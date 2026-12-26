package com.samp.mobile.launcher;

import android.Manifest;
import android.content.ComponentName;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.ServiceConnection;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.opengl.GLSurfaceView;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Message;
import android.os.Messenger;
import android.os.RemoteException;
import android.util.Log;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.constraintlayout.widget.ConstraintLayout;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.downloader.Progress;
import com.google.firebase.crashlytics.FirebaseCrashlytics;
import com.joom.paranoid.Obfuscate;
import com.samp.mobile.R;
import com.samp.mobile.launcher.config.Config;
import com.samp.mobile.launcher.util.ConfigValidator;
import com.samp.mobile.launcher.util.SharedPreferenceCore;
import com.samp.mobile.launcher.util.SignatureChecker;
import com.samp.mobile.launcher.util.Util;

import java.io.File;

import javax.microedition.khronos.egl.EGLConfig;
import javax.microedition.khronos.opengles.GL10;
@Obfuscate
public class SplashActivity extends AppCompatActivity {

    private final String[] permissions = {"android.permission.READ_EXTERNAL_STORAGE", "android.permission.WRITE_EXTERNAL_STORAGE", "android.permission.RECORD_AUDIO"};

    public int mGpuType;

    SharedPreferences prefs = null;

    AlertDialog.Builder builder;

    private final ServiceConnection mConnection = new ServiceConnection() {
        public void onServiceConnected(ComponentName componentName, IBinder iBinder) {
            Log.d("x1y2z", "UpdateService connected");
            mService = new Messenger(iBinder);
            checkUpdate();
        }

        public void onServiceDisconnected(ComponentName componentName) {
            Log.w("x1y2z", "UpdateService disconnected");
            mService = null;
        }
    };


    public IncomingHandler mInHandler;
    public Messenger mMessenger;
    public Messenger mService;

    private boolean mIsBind;
    private boolean mStatusReceived = false;
    private final Handler mWatchdogHandler = new Handler();
    private final Runnable mWatchdog = new Runnable() {
        @Override
        public void run() {
            if (mStatusReceived || isFinishing() || isDestroyed()) {
                return;
            }
            Log.e("x1y2z", "Splash watchdog: no GameStatus within timeout, routing by texdb readiness");
            routeAfterTimeout();
        }
    };

    private void routeAfterTimeout() {
        mStatusReceived = true;
        try {
            boolean texdbReady = ConfigValidator.areTexdbFilesReady(SplashActivity.this, mGpuType);
            if (texdbReady) {
                startActivity(new Intent(SplashActivity.this, MainActivity.class));
            } else {
                Intent intent = new Intent(SplashActivity.this, UpdateActivity.class);
                intent.putExtra("mode", UpdateActivity.UpdateMode.GameDataUpdate.name());
                startActivity(intent);
            }
        } catch (Exception e) {
            Log.e("x1y2z", "watchdog routing failed", e);
            startActivity(new Intent(SplashActivity.this, MainActivity.class));
        }
        finish();
    }

    private void armWatchdog() {
        mWatchdogHandler.removeCallbacks(mWatchdog);
        mWatchdogHandler.postDelayed(mWatchdog, 25000L);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_splash);

        Config.currentContext = this;
        prefs = getSharedPreferences("com.samp.mobile", MODE_PRIVATE);
        builder = new AlertDialog.Builder(this);

        if(!SignatureChecker.isSignatureValid(this, getPackageName())) {
            ((TextView)findViewById(R.id.launcher_orig_text)).setText(R.string.launcher_original);
        }

            if (!Util.isNetworkConnected(Config.currentContext)) {
                builder.setMessage(getString(R.string.splash_no_internet))
                        .setCancelable(false)
                        .setPositiveButton(R.string.splash_offline_continue, new DialogInterface.OnClickListener() {
                            public void onClick(DialogInterface dialog, int id) {
                                FirebaseCrashlytics.getInstance().setCrashlyticsCollectionEnabled(false);
                                startActivity(new Intent(SplashActivity.this, MainActivity.class));
                                finish();
                                dialog.dismiss();
                            }
                        })
                        .setNegativeButton("", null);
                AlertDialog alert = builder.create();
                alert.setTitle(R.string.splash_info);
                alert.show();
                return;
            }

            mInHandler = new IncomingHandler();
            mMessenger = new Messenger(mInHandler);

            GLSurfaceView.Renderer mGlRenderer = new GLSurfaceView.Renderer() {
                @Override
                public void onSurfaceCreated(GL10 gl10, EGLConfig eglConfig) {
                    UpdateActivity.eGPUType egputype;
                    String glGetString = gl10.glGetString(GL10.GL_EXTENSIONS);
                    String glGetString2 = gl10.glGetString(GL10.GL_EXTENSIONS);
                    if (glGetString2.contains("GL_IMG_texture_compression_pvrtc")) {
                        egputype = UpdateActivity.eGPUType.PVR;
                        mGpuType = 3;
                    } else if (glGetString2.contains("GL_EXT_texture_compression_dxt1") || glGetString2.contains("GL_EXT_texture_compression_s3tc") || glGetString2.contains("GL_AMD_compressed_ATC_texture")) {
                        egputype = UpdateActivity.eGPUType.DXT;
                        mGpuType = 1;
                    } else {
                        egputype = UpdateActivity.eGPUType.ETC;
                        mGpuType = 2;
                    }
                    prefs.edit().putInt("HORIZON_GPU_TYPE", mGpuType).apply();
                    Log.e("x1y2z", "GPU name: " + glGetString);
                    Log.e("x1y2z", "GPU type: " + egputype.name());

                    armWatchdog();
                    if (isPermissionsGranted()) {
                        mIsBind = bindService(new Intent(SplashActivity.this, UpdateService.class), mConnection, Context.BIND_AUTO_CREATE);
                        Log.d("x1y2z", "bindService(UpdateService) result=" + mIsBind);
                    } else {
                        Log.w("x1y2z", "storage/audio permissions not granted, requesting; watchdog armed");
                        ActivityCompat.requestPermissions(SplashActivity.this,
                                permissions,
                                1);
                    }
                }

                @Override
                public void onSurfaceChanged(GL10 gl10, int i, int i1) {

                }

                @Override
                public void onDrawFrame(GL10 gl10) {

                }
            };

        ConstraintLayout gpuLayout = findViewById(R.id.gpu);
        GLSurfaceView mGlSurfaceView = new GLSurfaceView(this);
        mGlSurfaceView.setRenderer(mGlRenderer);
        gpuLayout.addView(mGlSurfaceView);
    }

    public class IncomingHandler extends Handler {
        public IncomingHandler() {}

        @Override
        public void handleMessage(@NonNull Message msg) {
            super.handleMessage(msg);
            if (msg.what == 4) {
                UpdateActivity.UpdateStatus valueOf = UpdateActivity.UpdateStatus.valueOf(msg.getData().getString("status", ""));
                if (valueOf == UpdateActivity.UpdateStatus.Undefined) {
                    mStatusReceived = true;
                    mWatchdogHandler.removeCallbacks(mWatchdog);
                    Message obtain = Message.obtain((Handler) null, 5);
                    obtain.replyTo = mMessenger;
                    try {
                        if (mService != null) {
                            mService.send(obtain);
                        } else {
                            Log.e("x1y2z", "Undefined status but service is null; routing by texdb");
                            routeAfterTimeout();
                        }
                    } catch (RemoteException e5) {
                        e5.printStackTrace();
                        routeAfterTimeout();
                    }
                } else if (valueOf == UpdateActivity.UpdateStatus.CheckUpdate) {
                    Message obtain2 = Message.obtain((Handler) null, 4);
                    obtain2.replyTo = mMessenger;
                    try {
                        if (mService != null) {
                            mService.send(obtain2);
                        }
                    } catch (RemoteException e6) {
                        e6.printStackTrace();
                    }
                }
            } else if (msg.what == 5) {
                mStatusReceived = true;
                mWatchdogHandler.removeCallbacks(mWatchdog);
                UpdateActivity.GameStatus valueOf2 = UpdateActivity.GameStatus.valueOf(msg.getData().getString("status", ""));
                Log.i("x1y2z", "gameStatus = " + valueOf2);

                if (valueOf2 == UpdateActivity.GameStatus.UpdateRequired) {
                    // Horizon RP texdb gate: files.json may report "no updates"
                    // for a cache that was never fully downloaded (e.g. first
                    // launch through the old SAMP LAUNCHER entry, or a partial
                    // download). The descriptors are the ground truth: if any
                    // texdb/*.txt is missing we MUST go through UpdateActivity
                    // instead of dropping the user into MainActivity, where
                    // tapping Play crashed the native engine (SIGSEGV 0x110).
                    boolean texdbMissing = !ConfigValidator.areTexdbFilesReady(SplashActivity.this, mGpuType);
                    if(texdbMissing) {
                        Log.w("x1y2z", "texdb incomplete on device; forcing game-data download before MainActivity");
                    }
                    if(texdbMissing || !new SharedPreferenceCore().getBoolean(SplashActivity.this, "MODIFIED_DATA")) {
                        if(!isFinishing()) {
                            builder.setMessage(getString(R.string.splash_update_message))
                                    .setCancelable(false)
                                    .setPositiveButton(R.string.splash_update, new DialogInterface.OnClickListener() {
                                        public void onClick(DialogInterface dialog, int id) {
                                            finish();
                                            Intent intent = new Intent(SplashActivity.this, UpdateActivity.class);
                                            intent.putExtra("mode", UpdateActivity.UpdateMode.GameDataUpdate.name());
                                            startActivity(intent);
                                            finish();
                                            dialog.dismiss();
                                        }
                                    })
                                    .setNegativeButton(R.string.splash_no, new DialogInterface.OnClickListener() {
                                        @Override
                                        public void onClick(DialogInterface dialogInterface, int i) {
                                            // Never enter the launcher with an
                                            // incomplete texdb cache: Play would
                                            // crash natively. Force the download
                                            // flow (same as Update) instead.
                                            if (!ConfigValidator.areTexdbFilesReady(SplashActivity.this, mGpuType)) {
                                                Intent intent = new Intent(SplashActivity.this, UpdateActivity.class);
                                                intent.putExtra("mode", UpdateActivity.UpdateMode.GameDataUpdate.name());
                                                startActivity(intent);
                                            } else {
                                                startActivity(new Intent(SplashActivity.this, MainActivity.class));
                                            }
                                            finish();
                                            dialogInterface.dismiss();
                                        }
                                    });
                            AlertDialog alert = builder.create();
                            alert.setTitle(R.string.splash_update);
                            alert.show();
                        }
                    }
                    else {
                        startActivity(new Intent(SplashActivity.this, MainActivity.class));
                        finish();
                    }
                }
                else if (valueOf2 == UpdateActivity.GameStatus.GameUpdateRequired) {
                    // Horizon RP: never self-update the APK from the upstream
                    // samp-mobile.shop channel. That APK (android-159.apk,
                    // versionCode 159, signed by x1y2z) can never install over
                    // our Horizon-signed build (versionCode 21xx) — Android
                    // rejects it with "package appears to be invalid"
                    // (signature mismatch), which is exactly the dialog the
                    // user saw on 2026-12-23 16:20. Treat it as data-only:
                    // if texdb is ready go play, otherwise download data.
                    Log.w("x1y2z", "GameUpdateRequired from upstream channel ignored (foreign signature); routing by texdb");
                    if (ConfigValidator.areTexdbFilesReady(SplashActivity.this, mGpuType)) {
                        startActivity(new Intent(SplashActivity.this, MainActivity.class));
                    } else {
                        Intent intent = new Intent(SplashActivity.this, UpdateActivity.class);
                        intent.putExtra("mode", UpdateActivity.UpdateMode.GameDataUpdate.name());
                        startActivity(intent);
                    }
                    finish();
                }
                else if (valueOf2 == UpdateActivity.GameStatus.Unknown) {
                    // Network/files.json failure: never drop into MainActivity
                    // with an incomplete cache (Play would crash natively).
                    // If texdb is already complete we can play offline;
                    // otherwise force the download flow which retries.
                    if (ConfigValidator.areTexdbFilesReady(SplashActivity.this, mGpuType)) {
                        startActivity(new Intent(SplashActivity.this, MainActivity.class));
                    } else {
                        Log.w("x1y2z", "GameStatus Unknown and texdb incomplete; forcing UpdateActivity");
                        Intent intent = new Intent(SplashActivity.this, UpdateActivity.class);
                        intent.putExtra("mode", UpdateActivity.UpdateMode.GameDataUpdate.name());
                        startActivity(intent);
                    }
                    finish();
                }
                else {
                    startActivity(new Intent(SplashActivity.this, MainActivity.class));
                    finish();
                }

            }
        }
    }

    public void checkUpdate() {
        Log.d("x1y2z", "checkUpdate");
        Message obtain = Message.obtain((Handler) null, 0);
        obtain.getData().putInt("gputype", mGpuType);
        obtain.replyTo = mMessenger;
        try {
            if (mService != null) {
                mService.send(obtain);
            } else {
                Log.e("x1y2z", "checkUpdate: service not connected yet");
            }
        } catch (RemoteException e5) {
            e5.printStackTrace();
        }
    }

    public boolean isPermissionsGranted()
    {
        int size = permissions.length;

        for (int i = 0; i < size; i++) {
            if (ContextCompat.checkSelfPermission(this, permissions[i])
                    != PackageManager.PERMISSION_GRANTED) {
                return false;
            }
        }

        return true;
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode != 1) {
            return;
        }
        if (!isPermissionsGranted()) {
            Toast.makeText(this, getString(R.string.no_permissions), Toast.LENGTH_LONG).show();
            // getExternalFilesDir() needs no legacy storage permission on
            // modern Android; binding anyway prevents a permanent splash
            // hang when the user denies READ/WRITE_EXTERNAL_STORAGE.
            Log.w("x1y2z", "permissions denied; binding UpdateService anyway (app-specific storage)");
            mIsBind = bindService(new Intent(this, UpdateService.class), mConnection, Context.BIND_AUTO_CREATE);
        } else {
            mIsBind = bindService(new Intent(this, UpdateService.class), mConnection, Context.BIND_AUTO_CREATE);
        }

    }

    @Override
    public void onDestroy() {
        mWatchdogHandler.removeCallbacks(mWatchdog);
        super.onDestroy();
        if(mIsBind) {
            unbindService(mConnection);
            mIsBind = false;
        }
    }

    @Override
    protected void onResume() {
        super.onResume();

        if (prefs != null && prefs.getBoolean("firstrun", true)) {
            new SharedPreferenceCore().setInt(getApplicationContext(), "FPS_LIMIT", 60);
            new SharedPreferenceCore().setInt(getApplicationContext(), "MESSAGE_COUNT", 6);
            new SharedPreferenceCore().setBoolean(getApplicationContext(), "AIM", false);
            new SharedPreferenceCore().setBoolean(getApplicationContext(), "MODIFIED_DATA", false);
            new SharedPreferenceCore().setBoolean(getApplicationContext(), "AML", false);
            new SharedPreferenceCore().setBoolean(getApplicationContext(), "CLEO", false);
            new SharedPreferenceCore().setBoolean(getApplicationContext(), "MLOADER", false);
            new SharedPreferenceCore().setInt(getApplicationContext(), "VERSION", 0);
            prefs.edit().putBoolean("firstrun", false).apply();
        }
    }
}
