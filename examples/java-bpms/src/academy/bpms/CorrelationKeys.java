package academy.bpms;

/**
 * Builds a stable Process Engine correlation ID from business fields.
 * A correlation service returns this value as ProcessCorrelationID.
 * Use a key that stays the same for the life of the instance, such as an order number.
 */
public final class CorrelationKeys {
    private CorrelationKeys() {}

    public static String forOrder(String orderId) {
        if (orderId == null || orderId.trim().isEmpty()) {
            throw new IllegalArgumentException("orderId is required for correlation");
        }
        return "ORDER:" + orderId.trim();
    }

    public static String forOrderAndShipment(String orderId, String shipmentId) {
        if (shipmentId == null || shipmentId.trim().isEmpty()) {
            throw new IllegalArgumentException("shipmentId is required for correlation");
        }
        return forOrder(orderId) + "|SHIP:" + shipmentId.trim();
    }
}
