# JavaScript Process Engine example

A small Node.js backend that runs a teaching Process Engine. It is not IBM webMethods software. It shows the same ideas as the academy knowledge base: enable a model, start an instance from a document, pass a pipeline between steps, wait on a user task, fail and resubmit, and join a later message by correlation ID.

No npm packages. Node 18 or later.

```bash
node examples/js-process-engine/test.js
node examples/js-process-engine/server.js
# open http://127.0.0.1:8787
```

## What the sample process does

1. Start from a purchase document (`orderId`, `amount`).
2. Validate the request. Amounts over 5000 need a manager. That limit is a placeholder.
3. Check the budget. The demo page can make this service fail.
4. Post the order once. A second post of the same `orderId` returns the first confirmation.
5. Wait for a shipment whose correlation ID is `ORDER:<orderId>`.
6. Complete when that shipment arrives.

If the model is deployed but not enabled, `start` returns `NOT_ENABLED` and creates no instance.

## HTTP API

| Call | What it does |
| --- | --- |
| `GET /api/state` | Models, instances, tasks, correlations and the audit list |
| `POST /api/start` | Start `PurchaseRequest` with a JSON document |
| `POST /api/tasks/:id/complete` | Complete the waiting manager task |
| `POST /api/correlate` | Join the waiting instance for `orderId` |
| `POST /api/instances/:id/resubmit` | Re-run a failed instance from the failed step |
| `POST /api/services/budget` | `{ "fail": true }` or `{ "fail": false }` |

## Files

- `engine.js` — the engine: deploy, enable, start, route, wait, fail, resubmit, correlate
- `purchase-model.js` — the sample model and placeholder services
- `server.js` — the HTTP backend and the demo page
- `index.html` — buttons that call the backend
- `test.js` — checks the paths above
