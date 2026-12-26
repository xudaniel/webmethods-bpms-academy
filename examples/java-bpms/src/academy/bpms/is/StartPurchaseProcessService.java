package academy.bpms.is;

import com.wm.app.b2b.server.Service;
import com.wm.app.b2b.server.ServiceException;
import com.wm.data.IData;
import com.wm.data.IDataCursor;
import com.wm.data.IDataFactory;
import com.wm.data.IDataUtil;

/**
 * Starts a JMS-triggered process by calling pub.prt.jms:send.
 *
 * Placeholders, replace them with values from your own model:
 * - destinationName: the Destination Name on the subscription trigger Designer generated,
 *   often like YourProjectName_YourProcessName_SUBQUEUE
 * - documentType: the fully qualified receive document type, here academy.bpms.docs:PurchaseRequest
 * - connectionAliasName: default PE_NONTRANSACTIONAL_ALIAS when omitted
 *
 * useCSQ is false when guaranteed transitions are required.
 */
public final class StartPurchaseProcessService {
    private StartPurchaseProcessService() {}

    public static void startPurchaseProcess(IData pipeline) throws ServiceException {
        IDataCursor cursor = pipeline.getCursor();
        IDataCursor sendCursor = null;
        try {
            IData purchase = IDataFactory.create();
            IDataCursor purchaseCursor = purchase.getCursor();
            try {
                IDataUtil.put(purchaseCursor, "orderId", IDataUtil.getString(cursor, "orderId"));
                IDataUtil.put(purchaseCursor, "requester", IDataUtil.getString(cursor, "requester"));
                IDataUtil.put(purchaseCursor, "amount", IDataUtil.getString(cursor, "amount"));
                IDataUtil.put(purchaseCursor, "currency", IDataUtil.getString(cursor, "currency"));
                IDataUtil.put(purchaseCursor, "costCenter", IDataUtil.getString(cursor, "costCenter"));
            } finally {
                purchaseCursor.destroy();
            }

            IData send = IDataFactory.create();
            sendCursor = send.getCursor();
            IDataUtil.put(sendCursor, "destinationName", "Academy_PurchaseApproval_SUBQUEUE");
            IDataUtil.put(sendCursor, "destinationType", "QUEUE");
            IDataUtil.put(sendCursor, "documentType", "academy.bpms.docs:PurchaseRequest");
            IDataUtil.put(sendCursor, "data", purchase);
            IDataUtil.put(sendCursor, "deliveryMode", "PERSISTENT");
            IDataUtil.put(sendCursor, "useCSQ", "false");

            IData result = Service.doInvoke("pub.prt.jms", "send", send);
            IDataUtil.put(cursor, "JMSMessageID", Pipeline.getString(result, "JMSMessageID"));
        } catch (Exception e) {
            throw new ServiceException(e);
        } finally {
            if (sendCursor != null) sendCursor.destroy();
            cursor.destroy();
        }
    }
}
