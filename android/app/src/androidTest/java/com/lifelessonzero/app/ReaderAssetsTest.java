package com.lifelessonzero.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.InputStream;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class ReaderAssetsTest {
    @Test
    public void offlineReaderIsBundled() throws Exception {
        Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        assertEquals("com.lifelessonzero.app", context.getPackageName());
        for (String path : new String[]{"public/index.html", "public/books.webp", "public/night.webp"}) {
            try (InputStream file = context.getAssets().open(path)) {
                assertTrue(file.read() != -1);
            }
        }
    }
}
