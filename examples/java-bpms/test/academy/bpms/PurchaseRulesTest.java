package academy.bpms;

import java.math.BigDecimal;
import java.util.List;

/** Plain Java checks. Run with examples/java-bpms/run-tests.sh. No JUnit jar is required. */
public final class PurchaseRulesTest {
    public static void main(String[] args) {
        PurchaseRequest ok = new PurchaseRequest("PO-1001", "mia", new BigDecimal("1200.00"), "CAD", "CC-10");
        check(PurchaseRules.validate(ok).isEmpty(), "valid request should pass");
        check(!PurchaseRules.needsManagerApproval(ok), "1200 CAD is under the placeholder limit");

        PurchaseRequest high = new PurchaseRequest("PO-1002", "mia", new BigDecimal("5000.01"), "CAD", "CC-10");
        check(PurchaseRules.needsManagerApproval(high), "amount over the placeholder limit needs a manager");

        PurchaseRequest bad = new PurchaseRequest(" ", "", new BigDecimal("0"), "GBP", null);
        List<String> errors = PurchaseRules.validate(bad);
        check(errors.size() >= 4, "blank and invalid fields should be reported, got " + errors);

        check(PurchaseRules.validate(null).contains("request is required"), "null request");
        System.out.println("PurchaseRulesTest OK");
    }

    private static void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
