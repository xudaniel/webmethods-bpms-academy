package academy.bpms.is;

import com.wm.app.b2b.server.Service;
import com.wm.app.b2b.server.ServiceException;
import com.wm.data.IData;
import com.wm.data.IDataCursor;
import com.wm.data.IDataFactory;
import com.wm.data.IDataUtil;

/**
 * Queues a standalone Task Engine task from Integration Server with
 * pub.task.taskclient:queueTask. A process user-task step normally creates the
 * task itself; use this when a Java service must open a task outside that step.
 *
 * Placeholders:
 * - taskTypeID PurchaseApproval must match the deployed task type ID exactly (case-sensitive)
 * - the WmTaskClient user, or the optional user input, must be allowed to queue tasks
 *
 * TaskData has no fixed structure; its fields depend on the task type.
 */
public final class QueueApprovalTaskService {
    private QueueApprovalTaskService() {}

    public static void queueApprovalTask(IData pipeline) throws ServiceException {
        IDataCursor cursor = pipeline.getCursor();
        IDataCursor inputCursor = null;
        IDataCursor infoCursor = null;
        IDataCursor dataCursor = null;
        try {
            String orderId = IDataUtil.getString(cursor, "orderId");

            IData taskInfo = IDataFactory.create();
            infoCursor = taskInfo.getCursor();
            IDataUtil.put(infoCursor, "name", "Approve purchase " + orderId);
            IDataUtil.put(infoCursor, "priority", "medium");

            IData taskData = IDataFactory.create();
            dataCursor = taskData.getCursor();
            IDataUtil.put(dataCursor, "orderId", orderId);
            IDataUtil.put(dataCursor, "amount", IDataUtil.getString(cursor, "amount"));
            IDataUtil.put(dataCursor, "requester", IDataUtil.getString(cursor, "requester"));

            IData input = IDataFactory.create();
            inputCursor = input.getCursor();
            IDataUtil.put(inputCursor, "taskTypeID", "PurchaseApproval");
            IDataUtil.put(inputCursor, "TaskQueueInfo", taskInfo);
            IDataUtil.put(inputCursor, "TaskData", taskData);
            IDataUtil.put(inputCursor, "CallbackServiceName", "academy.bpms.steps:approvalFinished");

            IData output = Service.doInvoke("pub.task.taskclient", "queueTask", input);
            IDataUtil.put(cursor, "taskID", Pipeline.getString(output, "taskID"));
        } catch (Exception e) {
            throw new ServiceException(e);
        } finally {
            if (dataCursor != null) dataCursor.destroy();
            if (infoCursor != null) infoCursor.destroy();
            if (inputCursor != null) inputCursor.destroy();
            cursor.destroy();
        }
    }
}
