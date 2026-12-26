package academy.bpms;

/** Plain Java checks for correlation keys and the idempotent ledger. */
public final class CorrelationAndIdempotencyTest {
    public static void main(String[] args) {
        check("ORDER:PO-1001".equals(CorrelationKeys.forOrder(" PO-1001 ")), "order key");
        check("ORDER:PO-1001|SHIP:S9".equals(CorrelationKeys.forOrderAndShipment("PO-1001", "S9")), "two-field key");
        try {
            CorrelationKeys.forOrder(" ");
            throw new AssertionError("blank orderId should fail");
        } catch (IllegalArgumentException expected) {
            // expected
        }

        IdempotentLedger ledger = new IdempotentLedger();
        IdempotentLedger.Result first = ledger.remember("ORDER:PO-1001|post", new IdempotentLedger.Result("POSTED", "CNF-1"));
        IdempotentLedger.Result again = ledger.remember("ORDER:PO-1001|post", new IdempotentLedger.Result("POSTED", "CNF-2"));
        check(first.confirmationId().equals("CNF-1"), "first confirmation");
        check(again.confirmationId().equals("CNF-1"), "retry must return the first confirmation");
        check(ledger.alreadyDone("ORDER:PO-1001|post"), "ledger remembers the key");
        check(ledger.find("ORDER:PO-1001|other") == null, "unknown key");

        String line = StepLog.line("PurchaseApproval", "validate", "PO-1001", "OK", "amount=1200");
        check(line.contains("orderId=\"PO-1001\"") && line.contains("outcome=\"OK\""), "structured log line");
        System.out.println("CorrelationAndIdempotencyTest OK");
    }

    private static void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
