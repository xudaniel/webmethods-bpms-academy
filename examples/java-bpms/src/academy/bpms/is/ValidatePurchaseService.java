package academy.bpms.is;

import academy.bpms.PurchaseRequest;
import academy.bpms.PurchaseRules;
import academy.bpms.StepLog;
import com.wm.app.b2b.server.ServiceException;
import com.wm.data.IData;
import com.wm.data.IDataCursor;
import com.wm.data.IDataUtil;
import java.math.BigDecimal;
import java.util.List;

/**
 * Illustrative Java service for a BPM service step: academy.bpms.steps:validatePurchase.
 *
 * Map the step inputs orderId, requester, amount, currency and costCenter onto this service.
 * The Process Engine wraps the service in a generated mapping flow; this class only reads
 * and writes the pipeline fields it needs.
 *
 * A validation failure throws ServiceException so the step fails and Monitor can show it.
 * Do not call Service.throwError.
 *
 * amount arrives as a String in this example so the document type stays simple.
 * Package name academy.bpms is a placeholder.
 */
public final class ValidatePurchaseService {
    private ValidatePurchaseService() {}

    public static void validatePurchase(IData pipeline) throws ServiceException {
        IDataCursor cursor = pipeline.getCursor();
        try {
            PurchaseRequest request = new PurchaseRequest(
                IDataUtil.getString(cursor, "orderId"),
                IDataUtil.getString(cursor, "requester"),
                parseAmount(IDataUtil.getString(cursor, "amount")),
                IDataUtil.getString(cursor, "currency"),
                IDataUtil.getString(cursor, "costCenter")
            );

            List<String> errors = PurchaseRules.validate(request);
            if (!errors.isEmpty()) {
                String detail = String.join("; ", errors);
                System.out.println(StepLog.line("PurchaseApproval", "validatePurchase", request.orderId(), "INVALID", detail));
                throw new ServiceException("Purchase request is not valid: " + detail);
            }

            boolean manager = PurchaseRules.needsManagerApproval(request);
            IDataUtil.put(cursor, "validationStatus", "OK");
            IDataUtil.put(cursor, "needsManagerApproval", manager ? "true" : "false");
            System.out.println(StepLog.line(
                "PurchaseApproval",
                "validatePurchase",
                request.orderId(),
                "OK",
                manager ? "manager approval required" : "within placeholder auto limit"
            ));
        } catch (ServiceException e) {
            throw e;
        } catch (RuntimeException e) {
            throw new ServiceException(e);
        } finally {
            cursor.destroy();
        }
    }

    private static BigDecimal parseAmount(String amount) throws ServiceException {
        if (amount == null || amount.trim().isEmpty()) return null;
        try {
            return new BigDecimal(amount.trim());
        } catch (NumberFormatException e) {
            throw new ServiceException("amount is not a number: " + amount);
        }
    }
}
