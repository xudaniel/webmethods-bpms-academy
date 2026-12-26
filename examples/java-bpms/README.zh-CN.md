# IBM webMethods BPMS 的 Java 示例

这些文件配合知识库主题：**面向 BPM 步骤的 Java 服务**、**用 Java 调用 Process Engine 和 Monitor**、**用 Java 和 REST 调用 Task Engine**，以及 **Java 模式：关联、重试、JMS 和测试**。

它们是教学示例。主机名、凭据、包名、任务类型 ID 和队列名都是占位符。

## 这里能直接编译的部分

`src/academy/bpms/` 里的辅助类只用 Java 标准库：

- `PurchaseRules`：校验和一个示意用的审批上限
- `CorrelationKeys`：稳定的关联 ID
- `IdempotentLedger`：单元测试用的「第一次结果」记忆
- `StepLog`：一行结构化日志

```bash
examples/java-bpms/run-tests.sh
```

## 需要 Integration Server 库的部分

`src/academy/bpms/is/` 和 `src/academy/bpms/client/` 下的类会 import `com.wm.data` 和 `com.wm.app.b2b`。请用你自己安装里的 Integration Server jar 来编译，例如 `wm-isserver.jar` 和 `wm-isclient.jar`。本仓库不附带这些库。

| 类 | 作用 |
| --- | --- |
| `ValidatePurchaseService` | BPM 服务步骤：读 pipeline、校验、写输出、抛出 `ServiceException` |
| `CorrelateOrderService` | 返回 `ProcessCorrelationID` 的关联服务 |
| `PostOrderService` | 幂等的步骤处理，用 `Service.doInvoke` 调用另一个服务 |
| `StartPurchaseProcessService` | 用 `pub.prt.jms:send` 启动流程 |
| `ReceiveShipmentService` | 查找关联的 JMS 触发器服务 |
| `QueueApprovalTaskService` | 用 `pub.task.taskclient:queueTask` 排队任务 |
| `StartProcessClient` | 外部 `Context` 客户端 |
| `TaskEngineRestClient` | 调用 `/rest/pub/opentask` 的外部 REST 客户端 |

在 Integration Server 上的 Java 服务里，调用 Task Engine 要用 `pub.task.taskclient`，不要用 Task Engine 的 Web 服务。

内存里的 `IdempotentLedger` 只用于测试。生产步骤必须把业务键记在持久存储里。
