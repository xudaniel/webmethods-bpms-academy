package academy.bpms.is;

import academy.bpms.IdempotentLedger;
import academy.bpms.StepLog;
import com.wm.app.b2b.server.Service;
import com.wm.app.b2b.server.ServiceException;
import com.wm.data.IData;
import com.wm.data.IDataCursor;
import com.wm.data.IDataUtil;

/**
 * Illustrative idempotent service step: academy.bpms.steps:postOrder.
 *
 * Monitor resubmit and Process Engine retries can run a step more than once.
 * This wrapper looks up a confirmation written by an earlier successful run.
 * The in-memory ledger in this sample is NOT safe for a cluster or a restart.
 * Replace IdempotentLedger with a lookup in the system of record, keyed by orderId.
 *
 * The downstream call is a placeholder service academy.bpms.erp:createPurchaseOrder.
 * Retry Count on the service task retries only an ISRuntimeException; a ServiceException
 * fails the step.
 */
public final class PostOrderService {
    private static final IdempotentLedger LEDGER = new IdempotentLedger();

    private PostOrderService() {}

    public static void postOrder(IData pipeline) throws ServiceException {
        IDataCursor cursor = pipeline.getCursor();
        try {
            String orderId = IDataUtil.getString(cursor, "orderId");
            String key = "ORDER:" + orderId + "|post";
            IdempotentLedger.Result previous = LEDGER.find(key);
            if (previous != null) {
                IDataUtil.put(cursor, "postingStatus", previous.status());
                IDataUtil.put(cursor, "confirmationId", previous.confirmationId());
                IDataUtil.put(cursor, "idempotentReplay", "true");
                System.out.println(StepLog.line("PurchaseApproval", "postOrder", orderId, "REPLAY", previous.confirmationId()));
                return;
            }

            IData input = Pipeline.document("orderId", orderId);
            IData output;
            try {
                output = Service.doInvoke("academy.bpms.erp", "createPurchaseOrder", input);
            } catch (Exception e) {
                System.out.println(StepLog.line("PurchaseApproval", "postOrder", orderId, "FAILED", e.getMessage()));
                throw new ServiceException(e);
            }

            String confirmationId = Pipeline.getString(output, "confirmationId");
            if (confirmationId == null || confirmationId.isBlank()) {
                throw new ServiceException("ERP did not return confirmationId for " + orderId);
            }
            IdempotentLedger.Result stored = LEDGER.remember(key, new IdempotentLedger.Result("POSTED", confirmationId));
            IDataUtil.put(cursor, "postingStatus", stored.status());
            IDataUtil.put(cursor, "confirmationId", stored.confirmationId());
            IDataUtil.put(cursor, "idempotentReplay", "false");
            System.out.println(StepLog.line("PurchaseApproval", "postOrder", orderId, "POSTED", stored.confirmationId()));
        } finally {
            cursor.destroy();
        }
    }
}
