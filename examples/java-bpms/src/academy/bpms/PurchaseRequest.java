package academy.bpms;

import java.math.BigDecimal;
import java.util.Objects;

/**
 * Business payload for one purchase request.
 * Field names match the illustrative Integration Server document academy.bpms.docs:PurchaseRequest.
 */
public final class PurchaseRequest {
    private final String orderId;
    private final String requester;
    private final BigDecimal amount;
    private final String currency;
    private final String costCenter;

    public PurchaseRequest(String orderId, String requester, BigDecimal amount, String currency, String costCenter) {
        this.orderId = orderId;
        this.requester = requester;
        this.amount = amount;
        this.currency = currency;
        this.costCenter = costCenter;
    }

    public String orderId() { return orderId; }
    public String requester() { return requester; }
    public BigDecimal amount() { return amount; }
    public String currency() { return currency; }
    public String costCenter() { return costCenter; }

    @Override
    public boolean equals(Object other) {
        if (this == other) return true;
        if (!(other instanceof PurchaseRequest that)) return false;
        return Objects.equals(orderId, that.orderId)
            && Objects.equals(requester, that.requester)
            && Objects.equals(amount, that.amount)
            && Objects.equals(currency, that.currency)
            && Objects.equals(costCenter, that.costCenter);
    }

    @Override
    public int hashCode() {
        return Objects.hash(orderId, requester, amount, currency, costCenter);
    }
}
