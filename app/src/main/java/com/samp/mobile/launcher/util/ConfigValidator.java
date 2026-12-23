package com.samp.mobile.launcher.util;

import android.content.Context;
import android.content.res.AssetManager;
import android.util.Log;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

public class ConfigValidator {
    private static final String TAG = "ConfigValidator";

    public static boolean validateConfigFiles(Context context) {
        File externalFilesDir = context.getExternalFilesDir(null);
        if (externalFilesDir == null) {
            Log.e(TAG, "External files directory is unavailable");
            return false;
        }

        File file = new File(externalFilesDir, "SAMP/settings.ini");
        if (!file.exists() || file.length() == 0L || !file.canRead()) {
            File parent = file.getParentFile();
            if (parent == null || (!parent.exists() && !parent.mkdirs())) {
                Log.e(TAG, "Unable to create settings directory: " + file.getParent());
                return false;
            }

            if (!copyAsset(context.getAssets(), "settings.ini", file.toString())) {
                Log.e(TAG, "Unable to copy settings.ini to " + file.getAbsolutePath());
                return false;
            }
        }
        boolean valid = file.isFile() && file.canRead() && file.length() > 0L;
        Log.i(TAG, "settings.ini path=" + file.getAbsolutePath()
                + " size=" + file.length() + " readable=" + file.canRead()
                + " valid=" + valid);
        return valid;
        /*File file2 = new File(externalFilesDir, "gta_sa.set");
        if (!file2.exists()) {
            file2.getParentFile().mkdirs();
            copyAsset(context.getAssets(), "gta_sa.set", file2.toString());
        }*/
    }

    static boolean copyAsset(AssetManager assetManager, String str, String str2) {
        try (InputStream inputStream = assetManager.open(str);
             OutputStream outputStream = new FileOutputStream(str2)) {
            copyFile(inputStream, outputStream);
            outputStream.flush();
            return true;
        } catch (Exception e) {
            Log.e(TAG, "Failed to copy asset " + str, e);
            return false;
        }
    }

    static void copyFile(InputStream inputStream, OutputStream outputStream) throws IOException {
        byte[] bArr = new byte[1024];
        while (true) {
            int read = inputStream.read(bArr);
            if (read != -1) {
                outputStream.write(bArr, 0, read);
            } else {
                return;
            }
        }
    }
}
