package com.samp.mobile.launcher.util;

import android.content.Context;
import android.content.res.AssetManager;
import android.util.Log;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;

/** Validates and materializes the files required by the GTA 2.10 native engine. */
public final class ConfigValidator {
    private static final String TAG = "ConfigValidator";
    private static final String[] REQUIRED_FILES = new String[] {
            "Text/american.gxt",
            "Textures/fonts/RussianFont.png",
            "Textures/fonts/RussianFont.met",
            "data/mainV1.scm",
            "data/scriptv1.img",
            "data/script/scriptv1.img",
            "data/fonts.dat",
            "data/handling.cfg"
    };

    // Texture-database descriptors downloaded by UpdateService from the
    // files.json channel (NOT bundled in the APK, ~1 GB total). The native
    // engine loads each texdb/<name>/<name>.txt during
    // CGame::InitialiseRenderWare() and then CFont::Initialise() resolves
    // font textures through the loaded databases. Starting the game
    // without them crashed with SIGSEGV in TextureDatabaseRuntime::
    // GetTexture (fault 0x110) on TECNO CK8n -- see logcat 2026-12-23.
    // These .txt files are format-independent (no .dxt/.pvr/.etc infix),
    // so this gate is safe for every GPU type. "samp" is included because
    // the non-VER_SAMP branch of InitialiseRenderWare (the one actually
    // compiled, VER_SAMP is never defined) loads it too.
    private static final String[] REQUIRED_TEXDB_FILES = new String[] {
            "texdb/mobile/mobile.txt",
            "texdb/txd/txd.txt",
            "texdb/gta3/gta3.txt",
            "texdb/gta_int/gta_int.txt",
            "texdb/player/player.txt",
            "texdb/menu/menu.txt",
            "texdb/samp/samp.txt"
    };

    private ConfigValidator() { }

    public static boolean validateConfigFiles(Context context) {
        File root = context.getExternalFilesDir(null);
        if (root == null) {
            Log.e(TAG, "External files directory is unavailable");
            return false;
        }
        File settings = new File(root, "SAMP/settings.ini");
        // settings.ini is MANDATORY before native init: CSettings reads
        // "<storage>SAMP/settings.ini" during super.onCreate(). If it is
        // missing/empty/unreadable (fresh install, cleared data, direct
        // SAMP LAUNCHER start without MainActivity), copy the bundled
        // default now. An existing valid file (user nick/host/port) is
        // NEVER overwritten.
        if (!settings.isFile() || settings.length() == 0L || !settings.canRead()) {
            File parent = settings.getParentFile();
            if (parent == null || (!parent.exists() && !parent.mkdirs())) {
                Log.e(TAG, "Unable to create settings directory: " + settings.getParent());
                return false;
            }
            if (!copyAsset(context.getAssets(), "settings.ini", settings)) {
                Log.e(TAG, "Unable to copy settings.ini to " + settings.getAbsolutePath());
                return false;
            }
            Log.i(TAG, "Ensured settings.ini at " + settings.getAbsolutePath()
                    + " size=" + settings.length() + " readable=" + settings.canRead());
        }
        boolean assetsReady = materializeGameAssets(context, root);
        boolean texdbReady = areTexdbFilesReady(root);
        boolean valid = settings.isFile() && settings.canRead() && settings.length() > 0L
                && assetsReady && texdbReady;
        Log.i(TAG, "settings.ini path=" + settings.getAbsolutePath()
                + " size=" + settings.length() + " readable=" + settings.canRead()
                + " gameAssetsReady=" + assetsReady + " texdbReady=" + texdbReady
                + " valid=" + valid);
        return valid;
    }

    /** Copies only missing files listed by the repository's asset manifest. */
    private static boolean materializeGameAssets(Context context, File root) {
        boolean ok = true;
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(context.getAssets().open("assetfile.txt")))) {
            reader.readLine(); // number of entries
            String path;
            while ((path = reader.readLine()) != null) {
                path = path.trim();
                if (path.isEmpty() || "assetfile.txt".equals(path)) continue;
                File destination = new File(root, path);
                if (!destination.isFile() || destination.length() == 0L) {
                    if (!copyAsset(context.getAssets(), path, destination)) {
                        Log.e(TAG, "Unable to materialize asset: " + path);
                        ok = false;
                    }
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "Unable to read assetfile.txt", e);
            ok = false;
        }
        for (String path : REQUIRED_FILES) {
            File file = new File(root, path);
            if (!file.isFile() || file.length() == 0L || !file.canRead()) {
                Log.e(TAG, "Required GTA asset missing: " + file.getAbsolutePath());
                ok = false;
            }
        }
        return ok;
    }

    public static boolean areGameFilesReady(Context context) {
        File root = context.getExternalFilesDir(null);
        if (root == null) return false;
        for (String path : REQUIRED_FILES) {
            File file = new File(root, path);
            if (!file.isFile() || file.length() == 0L || !file.canRead()) return false;
        }
        // The native font init crashes hard (SIGSEGV) when texdb is
        // missing, so "ready to play" must include the texture databases.
        return areTexdbFilesReady(root);
    }

    /** True only when every texture database the engine loads exists. */
    public static boolean areTexdbFilesReady(Context context) {
        File root = context.getExternalFilesDir(null);
        return root != null && areTexdbFilesReady(root);
    }

    private static boolean areTexdbFilesReady(File root) {
        for (String path : REQUIRED_TEXDB_FILES) {
            File file = new File(root, path);
            if (!file.isFile() || file.length() == 0L || !file.canRead()) {
                Log.w(TAG, "Texture database missing (download via launcher first): "
                        + file.getAbsolutePath());
                return false;
            }
        }
        return true;
    }

    static boolean copyAsset(AssetManager assets, String assetPath, File destination) {
        File parent = destination.getParentFile();
        if (parent != null && !parent.exists() && !parent.mkdirs()) return false;
        try (InputStream input = assets.open(assetPath);
             OutputStream output = new FileOutputStream(destination)) {
            copyFile(input, output);
            output.flush();
            return true;
        } catch (Exception e) {
            Log.e(TAG, "Failed to copy asset " + assetPath, e);
            return false;
        }
    }

    static void copyFile(InputStream input, OutputStream output) throws IOException {
        byte[] buffer = new byte[8192];
        int count;
        while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
    }
}
