# 统一 Process Engine 服务器

这是同构教学 Process Engine 的零依赖 Node HTTP 服务器。不是 IBM 软件。

```bash
node examples/bpms-server/e2e.js
node examples/bpms-server/server.js
# 健康检查：http://127.0.0.1:8790/health
```

同一套引擎也在浏览器工作室 [`engine.html`](../../engine.html) 里运行。把工作室切换到 **连接后端服务器**，即可访问这个进程。

运行时若提供 Node `node:sqlite` 就用它存状态，否则用 `examples/bpms-server/data/` 下的原子 JSON 文件。

## 接口

| 调用 | 作用 |
| --- | --- |
| `GET /health` | 服务器已启动 |
| `GET/POST /api/definitions` | 列出或部署 JSON IR / BPMN 2.0 XML |
| `GET /api/definitions/:id` | 读取一个定义 |
| `GET /api/definitions/:id/bpmn` | 导出 BPMN 2.0 XML |
| `GET/POST /api/instances` | 列出或启动 |
| `GET /api/instances/:id` | 令牌、管道、审计 |
| `POST /api/instances/:id/suspend\|resume\|cancel\|resubmit` | Monitor 操作 |
| `POST /api/messages` | 按 `correlationKey`、`idempotencyKey` 关联消息 |
| `GET /api/messages/dlq` | 查看死信队列 |
| `GET /api/events` | Server-Sent Events |
| `GET /metrics` | Prometheus 文本格式 |
| `GET /telemetry/otlp` | OpenTelemetry OTLP JSON 轨迹 |
| `/rest/pub/opentask` | Task Engine REST，形状与 `examples/task-engine-server` 相同 |

可选的 Prometheus 与 Grafana 文件见 [`observability/`](observability/README.md)。
