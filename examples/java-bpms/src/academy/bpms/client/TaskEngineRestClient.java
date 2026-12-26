package academy.bpms.client;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

/**
 * External Java client for the Task Engine REST API on My webMethods Server.
 *
 * GET  /rest/pub/opentask?taskID=...&includeTaskData=true
 * POST /rest/pub/opentask   creates a task; underlying service is pub.task.taskclient:queueTask
 *
 * Placeholders:
 * - base URL https://mws.examplecorp.local:8585
 * - credentials from MWS_USER and MWS_PASSWORD
 * - taskTypeID PurchaseApproval
 *
 * REST parameter names are case-sensitive. From inside Integration Server, IBM says
 * to use the pub.task.taskclient built-in services rather than the Task Engine web service.
 */
public final class TaskEngineRestClient {
    public static void main(String[] args) throws Exception {
        String base = env("MWS_BASE", "https://mws.examplecorp.local:8585");
        String user = required("MWS_USER");
        String password = required("MWS_PASSWORD");
        String auth = Base64.getEncoder().encodeToString((user + ":" + password).getBytes(StandardCharsets.UTF_8));

        HttpClient http = HttpClient.newHttpClient();
        if (args.length > 0 && "get".equals(args[0])) {
            String taskId = args.length > 1 ? args[1] : "7565";
            HttpRequest get = HttpRequest.newBuilder(URI.create(base + "/rest/pub/opentask?taskID=" + taskId + "&includeTaskData=true"))
                .header("Authorization", "Basic " + auth)
                .header("Accept", "application/json")
                .GET()
                .build();
            HttpResponse<String> response = http.send(get, HttpResponse.BodyHandlers.ofString());
            System.out.println(response.statusCode());
            System.out.println(response.body());
            return;
        }

        String body = """
            {
              "taskTypeID": "PurchaseApproval",
              "TaskQueueInfo": { "name": "Approve purchase PO-1001", "priority": "medium" },
              "TaskData": { "orderId": "PO-1001", "amount": "1200.00", "requester": "mia" }
            }
            """;
        HttpRequest post = HttpRequest.newBuilder(URI.create(base + "/rest/pub/opentask"))
            .header("Authorization", "Basic " + auth)
            .header("Content-Type", "application/json")
            .header("Accept", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(body))
            .build();
        HttpResponse<String> response = http.send(post, HttpResponse.BodyHandlers.ofString());
        System.out.println(response.statusCode());
        System.out.println(response.body());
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
