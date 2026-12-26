package academy.bpms;

import java.util.Map;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Records the first successful result of a step so a later retry or Monitor resubmit
 * can return the same outcome instead of posting the business transaction twice.
 *
 * This in-memory map is only for unit tests and local reasoning. A production step
 * must persist the key in a database or the system of record, because Integration
 * Server memory is lost on restart and is not shared across a cluster.
 */
public final class IdempotentLedger {
    public record Result(String status, String confirmationId) {}

    private final Map<String, Result> done = new ConcurrentHashMap<>();

    public Result find(String idempotencyKey) {
        return done.get(requireKey(idempotencyKey));
    }

    /**
     * Stores the result of the first successful run. A later call with the same key
     * returns the stored result and does not replace it.
     */
    public Result remember(String idempotencyKey, Result result) {
        Objects.requireNonNull(result, "result");
        return done.computeIfAbsent(requireKey(idempotencyKey), key -> result);
    }

    public boolean alreadyDone(String idempotencyKey) {
        return done.containsKey(requireKey(idempotencyKey));
    }

    private static String requireKey(String key) {
        if (key == null || key.trim().isEmpty()) {
            throw new IllegalArgumentException("idempotency key is required");
        }
        return key.trim();
    }
}
