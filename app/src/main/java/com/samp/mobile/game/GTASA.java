package com.samp.mobile.game;

import android.content.Intent;
import android.content.res.Configuration;
import android.os.Bundle;
import android.util.Log;
import android.view.KeyEvent;
import android.widget.Toast;

import com.bytedance.shadowhook.ShadowHook;
import com.joom.paranoid.Obfuscate;
import com.samp.mobile.launcher.util.SharedPreferenceCore;
import com.samp.mobile.launcher.util.SignatureChecker;
import com.samp.mobile.launcher.util.ConfigValidator;
import com.wardrumstudios.utils.WarMedia;

@Obfuscate
public class GTASA extends WarMedia {
    // public static GTASA gtasaSelf = null;
    static String vmVersion;
    private boolean once = false;

    static {
        ShadowHook.init(new ShadowHook.ConfigBuilder()
                .setMode(ShadowHook.Mode.UNIQUE)
                .build());

        vmVersion = null;
        System.out.println("**** Loading SO's");
        try {
            vmVersion = System.getProperty("java.vm.version");
            System.out.println("vmVersion " + vmVersion);
            System.loadLibrary("ImmEmulatorJ");
        }
        catch (ExceptionInInitializerError | UnsatisfiedLinkError ignored) {
        }
        System.loadLibrary("GTASA");
        System.loadLibrary("bass");
        System.loadLibrary("samp");
    }

    public static void staticEnterSocialClub()
    {
        //  gtasaSelf.EnterSocialClub();
    }

    public static void staticExitSocialClub() {
        //gtasaSelf.ExitSocialClub();
    }

    public void AfterDownloadFunction() {

    }

    public void EnterSocialClub() {

    }

    public void ExitSocialClub() {

    }

    public boolean ServiceAppCommand(String str, String str2)
    {
        return false;
    }

    public int ServiceAppCommandValue(String str, String str2)
    {
        return 0;
    }

    public native void main();

    public void onActivityResult(int i, int i2, Intent intent)
    {
        super.onActivityResult(i, i2, intent);
    }

    public void onConfigurationChanged(Configuration configuration)
    {
        super.onConfigurationChanged(configuration);
    }

    public void onCreate(Bundle bundle)
    {
        // ORDER MATTERS (two opposite traps):
        // 1) Android throws SuperNotCalledException if onCreate returns
        //    without calling super -- so we must NEVER return early.
        // 2) WarMedia/WarGamepad.onCreate() boots the native engine, whose
        //    CSettings ctor reads SAMP/settings.ini and calls
        //    std::terminate() (SIGABRT) if the file is missing. So the
        //    settings file (and game assets) must be materialized BEFORE
        //    super.onCreate(), while still always calling super.
        // Previous fix moved validation after super (fixing trap 1) but
        // reintroduced the native SIGABRT (trap 2) on fresh installs where
        // MainActivity never ran (SAMP is itself a LAUNCHER activity).
        // Solution: validate+copy first (best-effort, no early return),
        // then unconditionally call super.
        boolean assetsOk = false;
        try {
            assetsOk = ConfigValidator.validateConfigFiles(this);
        } catch (Exception e) {
            Log.e("GTASA", "ConfigValidator threw; continuing to super.onCreate", e);
        }
        // Horizon RP texdb gate (logcat 2026-12-23, SIGSEGV 0x110):
        // validateConfigFiles now requires the downloaded texdb/*.txt
        // descriptors. If they are missing we must NOT boot the native
        // engine: CFont::Initialise() dereferences a texture database
        // that was never loaded and the process dies in the NVEvent
        // thread before any Java code can recover. Instead, super still
        // runs (no SuperNotCalledException) with the engine blocked, and
        // we bounce straight back to the launcher, which downloads the
        // game cache (including texdb) before allowing play again.
        boolean texdbOk = false;
        try {
            texdbOk = ConfigValidator.areTexdbFilesReady(this);
        } catch (Exception e) {
            Log.e("GTASA", "texdb check threw; blocking native engine", e);
        }
        if (!texdbOk) {
            horizonEngineBlocked = true;
            horizonBlockReason = "texdb missing";
            Log.e("GTASA", "Texture databases missing; native engine blocked, "
                    + "redirecting to launcher to download game data");
        }
        super.onCreate(bundle);

        if(!once)
        {
            once = true;
        }

        //if(!SignatureChecker.isSignatureValid(this, getPackageName()))
        //{
        //Toast.makeText(this, "Use original launcher! No remake", Toast.LENGTH_LONG).show();
        //return;
        //}

        if (!assetsOk) {
            Log.e("GTASA", "Game asset validation incomplete; settings.ini was still ensured by ConfigValidator");
            Toast.makeText(this,
                    texdbOk
                            ? "بعض ملفات اللعبة ناقصة وسيتم إكمالها. إذا توقفت اللعبة أعد فتح اللانشر."
                            : "ملفات رسومات اللعبة (texdb) غير مكتملة بعد. سيتم تنزيلها الآن من اللانشر ثم يمكنك اللعب.",
                    Toast.LENGTH_LONG).show();
        }
        if (!texdbOk) {
            try {
                Intent intent = new Intent(this, com.samp.mobile.launcher.MainActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TASK | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
            } catch (Exception e) {
                Log.e("GTASA", "Failed to redirect to launcher", e);
            }
            finish();
        }
        System.out.println("GTASA onCreate");
        //  gtasaSelf = this;
        //  wantsAccelerometer = true;

        if (new SharedPreferenceCore().getBoolean(this, "MLOADER")) {
            try {
                System.loadLibrary("monetloader");
            } catch (ExceptionInInitializerError | UnsatisfiedLinkError e) {
                Log.e("AXL", e.getMessage());
            }
        }
    }

    public void onDestroy()
    {
        System.out.println("GTASA onDestroy");
        super.onDestroy();
    }

    public boolean onKeyDown(int i, KeyEvent keyEvent)
    {
        return super.onKeyDown(i, keyEvent);
    }

    public void onPause()
    {
        System.out.println("GTASA onPause");
        super.onPause();
    }

    public void onRestart()
    {
        System.out.println("GTASA onRestart");
        super.onRestart();
    }

    public void onResume()
    {
        System.out.println("GTASA onResume");
        super.onResume();
    }

    public void onStart()
    {
        System.out.println("GTASA onStart");
        super.onStart();
    }

    public void onStop()
    {
        System.out.println("GTASA onStop");
        super.onStop();
    }

    public native void setCurrentScreenSize(int i, int i2);
}
