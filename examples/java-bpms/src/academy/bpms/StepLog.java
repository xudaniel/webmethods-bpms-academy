package academy.bpms;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.StringJoiner;

/**
 * Builds one structured log line for a BPM step.
 * The Java service writes the line; Integration Server service audit logging
 * separately records start, status, duration and, when configured, the input pipeline.
 */
public final class StepLog {
    private StepLog() {}

    public static String line(String processKey, String step, String orderId, String outcome, String detail) {
        Map<String, String> fields = new LinkedHashMap<>();
        fields.put("ts", Instant.now().toString());
        fields.put("process", nullToEmpty(processKey));
        fields.put("step", nullToEmpty(step));
        fields.put("orderId", nullToEmpty(orderId));
        fields.put("outcome", nullToEmpty(outcome));
        fields.put("detail", nullToEmpty(detail));
        StringJoiner joiner = new StringJoiner(" ");
        fields.forEach((k, v) -> joiner.add(k + "=" + quote(v)));
        return joiner.toString();
    }

    private static String nullToEmpty(String value) {
        return value == null ? "" : value;
    }

    private static String quote(String value) {
        return "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
    }
}
