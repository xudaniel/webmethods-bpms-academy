# 本地 Task Engine 服务器

一个不依赖 npm 包的 Node HTTP 服务器，用来代替 My webMethods Server 上的 `/rest/pub/opentask`。这是教学服务器，不是 IBM 软件。可以用它在没有 IBM 运行时的情况下，跑学院里的 Java `TaskEngineRestClient` 和一个小型 JS 客户端。

```bash
node examples/task-engine-server/e2e.js
node examples/task-engine-server/server.js
# 健康检查：http://127.0.0.1:8788/health
```

把 Java 客户端指过来：

```bash
export MWS_BASE=http://127.0.0.1:8788
export MWS_USER=academy
export MWS_PASSWORD=academy
javac -d /tmp/te-java examples/java-bpms/src/academy/bpms/client/TaskEngineRestClient.java
java -cp /tmp/te-java academy.bpms.client.TaskEngineRestClient
java -cp /tmp/te-java academy.bpms.client.TaskEngineRestClient get 1001
```

## 接口

| 调用 | 作用 |
| --- | --- |
| `GET /health` | 服务器已启动 |
| `POST /rest/pub/opentask` | 排队一个任务（`taskTypeID`、`TaskQueueInfo`、`TaskData`），返回 `taskID` |
| `GET /rest/pub/opentask?taskID=…&includeTaskData=true` | 读取一个任务 |
| `GET /rest/pub/opentask` | 搜索 / 列出（`queue`、`role`、`status`、`taskTypeID`） |
| `POST /rest/pub/opentask/accept` | 认领 / 接受 |
| `POST /rest/pub/opentask/delegate` | 改派给用户或角色 |
| `PUT /rest/pub/opentask` | 更新；`status` 为 `Completed` 时完成任务 |
| `POST /api/process/start` | 启动教学用采购流程，停在经理任务上 |

IBM 文档写明 My webMethods Server 上的 `/rest/pub/opentask`：GET 读取任务，POST 创建任务，PUT 更新任务。参数名区分大小写。这个服务器按上面的教学字段跟随这一形状，并不实现完整的 IBM REST 接口。

浏览器收件箱在 [`tasks.html`](../../tasks.html)。引擎在 `js/task-engine/engine.js`。
