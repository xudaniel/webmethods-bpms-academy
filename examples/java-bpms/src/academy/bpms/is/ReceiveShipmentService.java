package academy.bpms.is;

import academy.bpms.CorrelationKeys;
import academy.bpms.StepLog;
import com.wm.app.b2b.server.Service;
import com.wm.app.b2b.server.ServiceException;
import com.wm.data.IData;
import com.wm.data.IDataCursor;
import com.wm.data.IDataUtil;

/**
 * Illustrative JMS trigger service. A JMS trigger receives the message and invokes
 * this service with the document on the pipeline.
 *
 * The service looks up the running process with pub.prt.correlate:lookupCorrelation.
 * If no mapping exists, that service creates a new process instance ID and mapping.
 * A late message can therefore start work you did not intend; test the no-match case.
 *
 * After lookup, a real solution publishes or routes the document so the waiting
 * receive step can join the instance. This sample records the lookup result only.
 */
public final class ReceiveShipmentService {
    private ReceiveShipmentService() {}

    public static void receiveShipment(IData pipeline) throws ServiceException {
        IDataCursor cursor = pipeline.getCursor();
        IDataCursor lookupCursor = null;
        try {
            String orderId = IDataUtil.getString(cursor, "orderId");
            String correlationId = CorrelationKeys.forOrder(orderId);

            IData lookup = com.wm.data.IDataFactory.create();
            lookupCursor = lookup.getCursor();
            IDataUtil.put(lookupCursor, "ProcessCorrelationID", correlationId);
            IDataUtil.put(lookupCursor, "MappingType", "IS");

            IData found = Service.doInvoke("pub.prt.correlate", "lookupCorrelation", lookup);
            String processInstanceId = Pipeline.getString(found, "ProcessInstanceID");
            String success = Pipeline.getString(found, "success");

            IDataUtil.put(cursor, "ProcessCorrelationID", correlationId);
            IDataUtil.put(cursor, "ProcessInstanceID", processInstanceId);
            IDataUtil.put(cursor, "correlationFound", success);
            System.out.println(StepLog.line(
                "PurchaseApproval",
                "receiveShipment",
                orderId,
                "true".equals(success) ? "CORRELATED" : "NO_MATCH",
                processInstanceId
            ));
        } catch (Exception e) {
            throw new ServiceException(e);
        } finally {
            if (lookupCursor != null) lookupCursor.destroy();
            cursor.destroy();
        }
    }
}
