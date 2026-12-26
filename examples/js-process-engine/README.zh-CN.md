# JavaScript Process Engine 示例

一个用 Node.js 写的小型后台，运行一台教学用的 Process Engine。它不是 IBM webMethods 软件。它演示学院知识库里的同一组概念：启用模型、用文档启动实例、在步骤之间传递 pipeline、等待人工任务、失败后重新提交，以及用关联 ID 让后到的消息加入正在等待的实例。

不需要 npm 包。Node 18 或更新版本。

```bash
node examples/js-process-engine/test.js
node examples/js-process-engine/server.js
# 打开 http://127.0.0.1:8787
```

## 示例流程做什么

1. 用采购文档启动（`orderId`、`amount`）。
2. 校验申请。金额超过 5000 需要经理审批。这个上限是占位符。
3. 检查预算。演示页可以让这个服务失败。
4. 同一 `orderId` 只过账一次。再次过账返回第一次的确认号。
5. 等待关联 ID 为 `ORDER:<orderId>` 的发货消息。
6. 发货消息到达后完成。

模型已部署但未启用时，`start` 返回 `NOT_ENABLED`，不会创建实例。

## HTTP API

| 调用 | 作用 |
| --- | --- |
| `GET /api/state` | 模型、实例、任务、关联和审计列表 |
| `POST /api/start` | 用 JSON 文档启动 `PurchaseRequest` |
| `POST /api/tasks/:id/complete` | 完成正在等待的经理任务 |
| `POST /api/correlate` | 让 `orderId` 对应的等待实例继续 |
| `POST /api/instances/:id/resubmit` | 从失败步骤重新运行失败的实例 |
| `POST /api/services/budget` | `{ "fail": true }` 或 `{ "fail": false }` |

## 文件

- `engine.js`：引擎本身，负责部署、启用、启动、路由、等待、失败、重新提交和关联
- `purchase-model.js`：示例模型和占位服务
- `server.js`：HTTP 后台和演示页
- `index.html`：调用后台的按钮
- `test.js`：检查上面这些路径
