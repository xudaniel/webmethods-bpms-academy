# Java examples for IBM webMethods BPMS

These files support the knowledge-base topics **Java services for BPM steps**, **Calling Process Engine and Monitor from Java**, **Task Engine from Java and REST**, and **Java patterns: correlation, retries, JMS and tests**.

They are teaching examples. Host names, credentials, package names, task type IDs and queue names are placeholders.

## What compiles here

The helpers in `src/academy/bpms/` use only the Java standard library:

- `PurchaseRules` — validation and a placeholder approval limit
- `CorrelationKeys` — stable correlation IDs
- `IdempotentLedger` — first-result memory for unit tests
- `StepLog` — one structured log line

```bash
examples/java-bpms/run-tests.sh
```

## What needs Integration Server libraries

The classes under `src/academy/bpms/is/` and `src/academy/bpms/client/` import `com.wm.data` and `com.wm.app.b2b`. Compile them with the Integration Server jars from your own installation, for example `wm-isserver.jar` and `wm-isclient.jar`. This repository does not ship those libraries.

| Class | Role |
| --- | --- |
| `ValidatePurchaseService` | BPM service step: read the pipeline, validate, write outputs, throw `ServiceException` |
| `CorrelateOrderService` | Correlation service that returns `ProcessCorrelationID` |
| `PostOrderService` | Idempotent step handler that calls another service with `Service.doInvoke` |
| `StartPurchaseProcessService` | Starts a process with `pub.prt.jms:send` |
| `ReceiveShipmentService` | JMS trigger service that looks up a correlation |
| `QueueApprovalTaskService` | Queues a task with `pub.task.taskclient:queueTask` |
| `StartProcessClient` | External `Context` client |
| `TaskEngineRestClient` | External REST client for `/rest/pub/opentask` |

From a Java service on Integration Server, call Task Engine work through `pub.task.taskclient`, not through the Task Engine web service.

The in-memory `IdempotentLedger` is for tests. A production step must remember the business key in a durable store.
