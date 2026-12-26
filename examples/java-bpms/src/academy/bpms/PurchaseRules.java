package academy.bpms;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Validation that a BPM service step can run before it calls a downstream system.
 * Keep this class free of Integration Server types so it can be unit-tested with plain Java.
 *
 * The amount limit below is an illustrative placeholder, not a product default.
 */
public final class PurchaseRules {
    public static final BigDecimal PLACEHOLDER_AUTO_LIMIT = new BigDecimal("5000.00");
    private static final Set<String> CURRENCIES = Set.of("CAD", "USD", "EUR");

    private PurchaseRules() {}

    public static List<String> validate(PurchaseRequest request) {
        List<String> errors = new ArrayList<>();
        if (request == null) {
            errors.add("request is required");
            return errors;
        }
        if (blank(request.orderId())) errors.add("orderId is required");
        if (blank(request.requester())) errors.add("requester is required");
        if (request.amount() == null || request.amount().signum() <= 0) {
            errors.add("amount must be greater than zero");
        }
        if (blank(request.currency()) || !CURRENCIES.contains(request.currency().toUpperCase(Locale.ROOT))) {
            errors.add("currency must be CAD, USD or EUR");
        }
        if (blank(request.costCenter())) errors.add("costCenter is required");
        return errors;
    }

    public static boolean needsManagerApproval(PurchaseRequest request) {
        return request != null
            && request.amount() != null
            && request.amount().compareTo(PLACEHOLDER_AUTO_LIMIT) > 0;
    }

    private static boolean blank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
