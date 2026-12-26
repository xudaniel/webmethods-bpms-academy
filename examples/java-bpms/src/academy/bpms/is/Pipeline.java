package academy.bpms.is;

import com.wm.data.IData;
import com.wm.data.IDataCursor;
import com.wm.data.IDataFactory;
import com.wm.data.IDataUtil;

/**
 * Small helpers around the Integration Server pipeline.
 * Requires the Integration Server libraries (wm-isserver.jar / IS_SERVER) on the compile classpath.
 * Always destroy a cursor in a finally block.
 */
public final class Pipeline {
    private Pipeline() {}

    public static String getString(IData pipeline, String key) {
        IDataCursor cursor = pipeline.getCursor();
        try {
            return IDataUtil.getString(cursor, key);
        } finally {
            cursor.destroy();
        }
    }

    public static IData getDocument(IData pipeline, String key) {
        IDataCursor cursor = pipeline.getCursor();
        try {
            return IDataUtil.getIData(cursor, key);
        } finally {
            cursor.destroy();
        }
    }

    public static void put(IData pipeline, String key, Object value) {
        IDataCursor cursor = pipeline.getCursor();
        try {
            IDataUtil.put(cursor, key, value);
        } finally {
            cursor.destroy();
        }
    }

    public static IData document(String... keysAndValues) {
        if (keysAndValues.length % 2 != 0) {
            throw new IllegalArgumentException("document() needs key/value pairs");
        }
        IData data = IDataFactory.create();
        IDataCursor cursor = data.getCursor();
        try {
            for (int i = 0; i < keysAndValues.length; i += 2) {
                IDataUtil.put(cursor, keysAndValues[i], keysAndValues[i + 1]);
            }
        } finally {
            cursor.destroy();
        }
        return data;
    }
}
