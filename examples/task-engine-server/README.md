# Local Task Engine server

A zero-dependency Node HTTP server that stands in for My webMethods Server `/rest/pub/opentask`. It is a teaching server, not IBM software. Use it to run the academy's Java `TaskEngineRestClient` and a small JS client without an IBM runtime.

```bash
node examples/task-engine-server/e2e.js
node examples/task-engine-server/server.js
# health: http://127.0.0.1:8788/health
```

Point the Java client at it:

```bash
export MWS_BASE=http://127.0.0.1:8788
export MWS_USER=academy
export MWS_PASSWORD=academy
javac -d /tmp/te-java examples/java-bpms/src/academy/bpms/client/TaskEngineRestClient.java
java -cp /tmp/te-java academy.bpms.client.TaskEngineRestClient
java -cp /tmp/te-java academy.bpms.client.TaskEngineRestClient get 1001
```

## Endpoints

| Call | What it does |
| --- | --- |
| `GET /health` | Server is up |
| `POST /rest/pub/opentask` | Queue a task (`taskTypeID`, `TaskQueueInfo`, `TaskData`); returns `taskID` |
| `GET /rest/pub/opentask?taskID=…&includeTaskData=true` | Read one task |
| `GET /rest/pub/opentask` | Search / list (`queue`, `role`, `status`, `taskTypeID`) |
| `POST /rest/pub/opentask/accept` | Claim / accept |
| `POST /rest/pub/opentask/delegate` | Reassign to a user or role |
| `PUT /rest/pub/opentask` | Update, or complete when `status` is `Completed` |
| `POST /api/process/start` | Start the teaching purchase process; it pauses on the manager task |

IBM documents `/rest/pub/opentask` on My webMethods Server: GET reads a task, POST creates one, PUT updates one. Parameter names are case-sensitive. This server follows that shape for the teaching fields above. It does not implement the full IBM REST surface.

The browser inbox is [`tasks.html`](../../tasks.html). The engine is `js/task-engine/engine.js`.
