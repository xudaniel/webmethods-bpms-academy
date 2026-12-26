package academy.bpms.is;

import academy.bpms.CorrelationKeys;
import com.wm.app.b2b.server.ServiceException;
import com.wm.data.IData;
import com.wm.data.IDataCursor;
import com.wm.data.IDataUtil;

/**
 * Illustrative correlation service for a receive step.
 * Designer correlation services are flow services built on the pub.prt:CorrelationService
 * specification. The same contract can be implemented as a Java service: read the incoming
 * document and write ProcessCorrelationID.
 *
 * Input document (placeholder): academy.bpms.docs:ShipmentArrived with orderId.
 * Output: ProcessCorrelationID.
 */
public final class CorrelateOrderService {
    private CorrelateOrderService() {}

    public static void correlateOrder(IData pipeline) throws ServiceException {
        IDataCursor cursor = pipeline.getCursor();
        try {
            IData document = IDataUtil.getIData(cursor, "document");
            String orderId = document == null
                ? IDataUtil.getString(cursor, "orderId")
                : Pipeline.getString(document, "orderId");
            String correlationId = CorrelationKeys.forOrder(orderId);
            IDataUtil.put(cursor, "ProcessCorrelationID", correlationId);
        } catch (IllegalArgumentException e) {
            throw new ServiceException(e);
        } finally {
            cursor.destroy();
        }
    }
}
