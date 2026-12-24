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
        // These descriptors are format-independent; payload validation below
        // also checks the required compressed files for the detected GPU.
        // "samp" is included because the non-VER_SAMP branch of
        // InitialiseRenderWare (the one actually compiled) loads it too.
    private static final String[] REQUIRED_TEXDB_FILES = new String[] {
            "texdb/mobile/mobile.txt",
            "texdb/txd/txd.txt",
            "texdb/gta3/gta3.txt",
            "texdb/gta_int/gta_int.txt",
            "texdb/player/player.txt",
            "texdb/menu/menu.txt",
            "texdb/samp/samp.txt"
    };

    // The core databases loaded with DF_Default require a complete compressed
    // payload, not just their descriptor. The ETC-class path uses DXT fallback
    // because the current cache manifest has no .etc variants. player/menu are
    // explicitly loaded as PVR by the native engine.
    private static final String[] DEFAULT_TEXDB_DATABASES = new String[] {
            "mobile", "txd", "gta3", "gta_int", "samp"
    };
    private static final String[] PVR_TEXDB_DATABASES = new String[] {"player", "menu"};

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
        boolean texdbReady = areTexdbFilesReady(root, getDetectedGpuType(context));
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
        return areTexdbFilesReady(root, getDetectedGpuType(context));
    }

    /** True only when every texture database the engine loads exists. */
    public static boolean areTexdbFilesReady(Context context) {
        File root = context.getExternalFilesDir(null);
        return root != null && areTexdbFilesReady(root, getDetectedGpuType(context));
    }

    /** GPU type values match UpdateActivity: DXT=1, ETC=2, PVR=3. */
    private static int getDetectedGpuType(Context context) {
        return context.getSharedPreferences("com.samp.mobile", Context.MODE_PRIVATE)
                .getInt("HORIZON_GPU_TYPE", 0);
    }

    /** GPU type values match UpdateActivity: DXT=1, ETC=2, PVR=3. */
    public static boolean areTexdbFilesReady(Context context, int gpuType) {
        File root = context.getExternalFilesDir(null);
        return root != null && areTexdbFilesReady(root, gpuType);
    }

    private static boolean areTexdbFilesReady(File root, int gpuType) {
        for (String path : REQUIRED_TEXDB_FILES) {
            File file = new File(root, path);
            if (!file.isFile() || file.length() == 0L || !file.canRead()) {
                Log.w(TAG, "Texture database missing (download via launcher first): "
                        + file.getAbsolutePath());
                return false;
            }
        }

        String coreFormat = gpuType == 3 ? "pvr" : (gpuType == 1 || gpuType == 2 ? "dxt" : null);
        for (String database : DEFAULT_TEXDB_DATABASES) {
            boolean ready = coreFormat == null
                    ? (hasTexdbVariant(root, database, "dxt")
                        || hasTexdbVariant(root, database, "pvr")
                        || hasTexdbVariant(root, database, "etc"))
                    : hasTexdbVariant(root, database, coreFormat);
            if (!ready) {
                Log.w(TAG, "Required " + (coreFormat == null ? "compressed" : coreFormat.toUpperCase())
                        + " texture payload missing for texdb/" + database);
                return false;
            }
        }
        for (String database : PVR_TEXDB_DATABASES) {
            if (!hasTexdbVariant(root, database, "pvr")) {
                Log.w(TAG, "Required PVR texture payload missing for texdb/" + database);
                return false;
            }
        }
        return true;
    }

    private static boolean hasTexdbVariant(File root, String database, String format) {
        File data = new File(root, "texdb/" + database + "/" + database + "." + format + ".dat");
        File index = new File(root, "texdb/" + database + "/" + database + "." + format + ".tmb");
        return data.isFile() && data.length() > 0L && data.canRead()
                && index.isFile() && index.length() > 0L && index.canRead();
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
