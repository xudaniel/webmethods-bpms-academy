package academy.bpms.client;

import com.wm.app.b2b.client.Context;
import com.wm.data.IData;
import com.wm.data.IDataCursor;
import com.wm.data.IDataFactory;
import com.wm.data.IDataUtil;

/**
 * External Java client that starts a purchase process through Integration Server.
 *
 * Placeholders:
 * - host and port: is.examplecorp.local:5555
 * - credentials: read from IS_USER and IS_PASSWORD; do not hard-code them
 * - service: academy.bpms.steps:startPurchaseProcess
 *
 * Needs the Integration Server client library on the classpath (wm-isclient.jar).
 */
public final class StartProcessClient {
    public static void main(String[] args) throws Exception {
        String host = env("IS_HOST", "is.examplecorp.local:5555");
        String user = required("IS_USER");
        String password = required("IS_PASSWORD");
        String orderId = args.length > 0 ? args[0] : "PO-1001";

        Context context = new Context();
        context.connect(host, user, password);
        try {
            IData inputs = IDataFactory.create();
            IDataCursor cursor = inputs.getCursor();
            try {
                IDataUtil.put(cursor, "orderId", orderId);
                IDataUtil.put(cursor, "requester", "mia");
                IDataUtil.put(cursor, "amount", "1200.00");
                IDataUtil.put(cursor, "currency", "CAD");
                IDataUtil.put(cursor, "costCenter", "CC-10");
            } finally {
                cursor.destroy();
            }
            IData outputs = context.invoke("academy.bpms.steps", "startPurchaseProcess", inputs);
            IDataCursor out = outputs.getCursor();
            try {
                System.out.println("JMSMessageID=" + IDataUtil.getString(out, "JMSMessageID"));
            } finally {
                out.destroy();
            }
        } finally {
            context.disconnect();
        }
    }

    private static String env(String name, String fallback) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? fallback : value;
    }

    private static String required(String name) {
        String value = System.getenv(name);
        if (value == null || value.isBlank()) {
            throw new IllegalStateException("Set " + name + " before running this client");
        }
        return value;
    }
}
