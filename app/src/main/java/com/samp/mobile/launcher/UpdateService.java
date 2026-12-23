package com.samp.mobile.launcher;

import android.app.Service;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.Looper;
import android.os.Message;
import android.os.Messenger;
import android.os.RemoteException;
import android.util.Log;

import com.android.volley.Response;
import com.android.volley.VolleyError;
import com.android.volley.toolbox.StringRequest;
import com.android.volley.toolbox.Volley;
import com.downloader.Error;
import com.downloader.OnDownloadListener;
import com.downloader.OnProgressListener;
import com.downloader.PRDownloader;
import com.downloader.PRDownloaderConfig;
import com.downloader.Progress;
import com.joom.paranoid.Obfuscate;
import com.samp.mobile.launcher.config.HorizonConfig;
import com.samp.mobile.launcher.data.FilesData;
import com.samp.mobile.launcher.util.Util;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.MalformedURLException;
import java.net.URL;
import java.util.ArrayList;
@Obfuscate
public class UpdateService extends Service {

    Messenger mMessenger;
    Messenger mActivityMessenger;
    IncomingHandler mInHandler;

    public UpdateActivity.GameStatus mGameStatus = UpdateActivity.GameStatus.Unknown;
    public UpdateActivity.UpdateStatus mUpdateStatus = UpdateActivity.UpdateStatus.Undefined;

    public boolean mDownloadingStatus = false;
    private int mDownloadGameRetries = 0;

    public long mUpdateGameDataSize = 0;
    public long mUpdateGameDataSizeUpdated = 0;
    public String mUpdateGameURL = "";
    public int mUpdateVersion;

    public ArrayList<String> mUpdateFiles;
    public ArrayList<String> mUpdateFilesName;
    public ArrayList<Long> mUpdateFilesSize;

    public int mGpuType = 0;

    @Override
    public void onCreate() {
        super.onCreate();
        HandlerThread handlerThread = new HandlerThread("ServiceStartArguments", 10);
        handlerThread.start();
        PRDownloader.initialize(getApplicationContext(), PRDownloaderConfig.newBuilder().setDatabaseEnabled(true).setReadTimeout(30000).setConnectTimeout(30000).build());
        mInHandler = new IncomingHandler(handlerThread.getLooper());
        mMessenger = new Messenger(mInHandler);
    }

    @Override
    public IBinder onBind(Intent intent) {
        return mMessenger.getBinder();
    }

    class IncomingHandler extends Handler {
        public IncomingHandler(Looper looper) {
            super(looper);
        }

        @Override
        public void handleMessage(Message msg) {
            mActivityMessenger = msg.replyTo;
            Message obtain = null;
            Messenger messenger = null;
            if (msg.what == 0) {
                Log.d("x1y2z", "UpdateService received checkUpdate (what=0)");
                mGpuType = msg.getData().getInt("gputype");
                if(mGpuType == 0)
                {
                    Log.e("x1y2z", "GPU not found");
                    mGameStatus = UpdateActivity.GameStatus.Unknown;
                    notifyGameStatus();
                    return;
                }
                startUpdating();
            } else if (msg.what == 1) {
                startGameUpdateChecking();
            } else if(msg.what == 2) {
                updateGame();
            } else if (msg.what == 4) {
                obtain = Message.obtain(mInHandler, 4);
                obtain.getData().putString("status", mUpdateStatus.name());
                UpdateService updateService = UpdateService.this;
                obtain.replyTo = updateService.mMessenger;
                messenger = updateService.mActivityMessenger;
                if (messenger != null) {
                    try {
                        messenger.send(obtain);
                    } catch (RemoteException e5) {
                        e5.printStackTrace();
                    }
                }
            } else if (msg.what == 5) {
                obtain = Message.obtain(mInHandler, 5);
                obtain.getData().putString("status", mGameStatus.name());
                obtain.replyTo = mMessenger;
                if (mActivityMessenger != null) {
                    try {
                        mActivityMessenger.send(obtain);
                    } catch (RemoteException e5) {
                        e5.printStackTrace();
                    }
                }

            } else if (msg.what == 7) {
                Log.d("x1y2z", "UpdateService received checkUpdate (what=7, from UpdateActivity)");
                mGpuType = msg.getData().getInt("gputype");
                if(mGpuType == 0)
                {
                    Log.e("x1y2z", "GPU not found");
                    mGameStatus = UpdateActivity.GameStatus.Unknown;
                    notifyGameStatus();
                    return;
                }
                startUpdating();
            }

        }
    }

    private void notifyGameStatus() {
        if (mActivityMessenger == null) {
            return;
        }
        Message obtain = Message.obtain(mInHandler, 5);
        obtain.getData().putString("status", mGameStatus.name());
        obtain.replyTo = mMessenger;
        try {
            mActivityMessenger.send(obtain);
        } catch (RemoteException e5) {
            e5.printStackTrace();
        }
    }

    void startUpdating()
    {
        setUpdateStatus(UpdateActivity.UpdateStatus.CheckUpdate);
        Volley.newRequestQueue(getApplicationContext()).add(new StringRequest(HorizonConfig.CLIENT_CONFIG_URL, new Response.Listener<String>() {
            @Override
            public void onResponse(String response) {
                try {
                    mUpdateFiles = new ArrayList<>();
                    mUpdateFilesName = new ArrayList<>();
                    mUpdateFilesSize = new ArrayList<>();

                    JSONObject jSONObject = new JSONObject(response).getJSONObject("client_config");
                    mUpdateVersion = jSONObject.getInt("version_code");
                    mUpdateGameURL = jSONObject.getString("url_launcher");

                    String string = jSONObject.getString("url_cache_files");

                    // Horizon RP (logcat 2026-12-23 16:04): getFilesInfo used
                    // to busy-wait forever on the static Util.responseFilesInt
                    // (stale value from a previous run -> empty JSON -> the
                    // catch below only printed a stack trace and Splash stayed
                    // on CheckUpdate forever). It now always returns a result
                    // and this catch always notifies the activity.
                    boolean filesOk = true;
                    try {
                        filesOk = getFilesInfo(string);
                    } catch (Exception e) {
                        Log.e("x1y2z", "getFilesInfo failed", e);
                        filesOk = false;
                    }

                    if (!filesOk) {
                        mGameStatus = UpdateActivity.GameStatus.Unknown;
                    } else if (!isGameUpdateExists()) {
                        if (mUpdateFiles.isEmpty()) {
                            mGameStatus = UpdateActivity.GameStatus.Updated;
                        }
                        else {
                            mGameStatus = UpdateActivity.GameStatus.UpdateRequired;
                        }
                    }
                    else {
                        mGameStatus = UpdateActivity.GameStatus.GameUpdateRequired;
                    }

                    setUpdateStatus(UpdateActivity.UpdateStatus.Undefined);

                } catch (JSONException e) {
                    Log.e("x1y2z", "client_config parse failed; notifying activity", e);
                    mGameStatus = UpdateActivity.GameStatus.Unknown;
                    try {
                        setUpdateStatus(UpdateActivity.UpdateStatus.Undefined);
                    } catch (Exception ignored) {
                    }
                }
            }
        }, new Response.ErrorListener() {
            @Override
            public void onErrorResponse(VolleyError error) {
                Log.d("x1y2z", "error " + error.toString());
                mGameStatus = UpdateActivity.GameStatus.Unknown;
                Message obtain = Message.obtain(mInHandler, 5);
                obtain.getData().putString("status", mGameStatus.name());
                obtain.replyTo = mMessenger;
                Messenger messenger = mActivityMessenger;
                if (messenger != null) {
                    try {
                        messenger.send(obtain);
                    } catch (RemoteException e5) {
                        e5.printStackTrace();
                    }
                }

            }
        }));
    }

    /** Returns true when files.json was fetched and parsed. Never hangs. */
    public boolean getFilesInfo(String response) throws JSONException {
        // Reset the static handshake: a leftover value from a previous
        // process/service run made this return instantly with empty/stale
        // JSON (the 16:04 stuck-splash bug).
        Util.responseFiles = "";
        Util.responseFilesInt = 0;
        new Thread(new Runnable() {
            @Override
            public void run() {
                HttpURLConnection connection = null;
                BufferedReader reader = null;

                try {
                    URL url = new URL(response);
                    connection = (HttpURLConnection) url.openConnection();
                    connection.setConnectTimeout(15000);
                    connection.setReadTimeout(30000);
                    connection.connect();


                    InputStream stream = connection.getInputStream();

                    reader = new BufferedReader(new InputStreamReader(stream));

                    StringBuffer buffer = new StringBuffer();
                    String line = "";

                    while ((line = reader.readLine()) != null) {
                        buffer.append(line+"\n");

                    }

                    Util.responseFiles = buffer.toString();
                    Util.responseFilesInt = 1;


                } catch (MalformedURLException e) {
                    e.printStackTrace();
                    Util.responseFilesInt = 2;
                } catch (IOException e) {
                    e.printStackTrace();
                    Util.responseFilesInt = 2;
                }
            }
        }).start();
        int i5;
        long deadline = System.currentTimeMillis() + 35000L;
        while (true) {
            i5 = Util.responseFilesInt;
            if (i5 != 0) {
                break;
            }
            if (System.currentTimeMillis() > deadline) {
                Log.e("x1y2z", "getFilesInfo timed out waiting for files.json");
                Util.responseFilesInt = 2;
                i5 = 2;
                break;
            }
            try {
                Thread.sleep(30);
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        }

        if(i5 == 2) return false;

        Log.d("x1y2z", "Info: " + Util.responseFiles);
        JSONObject jsonObject = new JSONObject(Util.responseFiles);
        JSONArray jsonArray = jsonObject.getJSONArray("files");
        Log.d("x1y2z", "Length: " + jsonArray.length());
        for(int i = 0; i<jsonArray.length(); i++) {
            FilesData fileData = new FilesData(jsonArray.getJSONObject(i).getString("name"), jsonArray.getJSONObject(i).getLong("size"), jsonArray.getJSONObject(i).getString("path"), jsonArray.getJSONObject(i).getString("url"));
            if (!fileData.getName().equals("samp_log.txt") && !fileData.getName().equals("svlog.txt") && !fileData.getName().equals("gtasatelem.set")) {
                if (!fileData.getName().equals("GTASAMP10.b") && !fileData.getName().equals(".htaccess")) {
                    if (!fileData.getName().equals("gta_sa.set")) {
                        if (!fileData.getName().equals("settings.ini")) {
                            String str = getExternalFilesDir(null) + "/";
                            File file = new File(str + fileData.getPath());
                            if (!file.exists() || file.length() != fileData.getSize()) {
                                // Horizon RP texdb download fix (logcat 2026-12-23):
                                // the native engine crashed in CFont::Initialise
                                // because texdb/ was never downloaded. Root cause:
                                // SAMP was a LAUNCHER activity, so this service
                                // often never ran before play. That entry point is
                                // fixed in AndroidManifest; here we make sure the
                                // download itself is complete and GPU-correct:
                                //  - player/playerhi/menu are loaded by the engine
                                //    with forced DF_PVR format, so their .pvr.
                                //    payloads are MANDATORY on every GPU (the old
                                //    exemption for these names was correct for
                                //    that reason and is preserved).
                                //  - mobile/txd/gta3/gta_int/samp use DF_Default:
                                //    download only the variant matching the
                                //    detected GPU (DXT=1 Adreno, ETC=2, PVR=3).
                                //    Format-independent files (.txt/.img/.toc/.tmb
                                //    without an infix) always pass, so every
                                //    descriptor the ConfigValidator gate checks
                                //    is guaranteed to be fetched.
                                String path = fileData.getPath();
                                boolean forcedPvrDb = path.contains("/player/")
                                        || path.contains("/playerhi/")
                                        || path.contains("/menu/");
                                if (!forcedPvrDb) {
                                    // ETC fallback (Mali/TECNO CK8n, logcat 16:04):
                                    // the live channel publishes ZERO .etc.
                                    // payloads (only .dxt. and .pvr.), so an ETC
                                    // device could never complete DF_Default
                                    // texdb. The native InstallUrezHooks patch
                                    // already rewrites the engine's .pvr names
                                    // to .dxt, so for ETC we download the .dxt.
                                    // set: the full file set lands on disk, the
                                    // texdb gate passes, and any texture the
                                    // Mali GLES driver rejects fails soft
                                    // (missing texture) instead of the launcher
                                    // hanging forever with no cache at all.
                                    if (path.contains(".dxt.") && mGpuType != 1 && mGpuType != 2)
                                        continue;
                                    else if (path.contains(".etc.") && mGpuType != 2)
                                        continue;
                                    else if (path.contains(".pvr.") && mGpuType != 3)
                                        continue;
                                }

                                mUpdateFiles.add(fileData.getPath());
                                Log.d("x1y2z", "File name: " + fileData.getName());
                                mUpdateFilesName.add(fileData.getName());
                                Log.d("x1y2z", "File path: " + fileData.getPath());
                                mUpdateFilesSize.add(fileData.getSize());
                                mUpdateGameDataSize=mUpdateGameDataSize+fileData.getSize();
                                Log.d("x1y2z", "File size: " + fileData.getSize());
                            }
                            Log.d("x1y2z", "Data size: " + mUpdateGameDataSize);
                        }
                    }
                }
            }
        }
        return true;
    }

    public void updateGame() {
        // Horizon RP: APK self-update from the upstream channel is disabled.
        // The upstream url_launcher APK is signed by x1y2z and carries a
        // LOWER versionCode (159) than our Horizon builds (21xx), so Android
        // always rejects it ("package appears to be invalid"). Horizon
        // updates ship only via GitHub releases / manual install. We only
        // ever download game DATA (files.json) from the channel.
        Log.d("UpdateService", "updateGame: APK self-update disabled for Horizon RP; sending done");
        Log.d("UpdateService", "updateGame done");
        //setUpdateStatus(UpdateActivity.UpdateStatus.Undefined);
        File file = new File(getExternalFilesDir(null) + "/download/update.apk");
        Message obtain = Message.obtain(mInHandler, 2);
        obtain.getData().putBoolean("status", true);
        obtain.getData().putString("apkPath", file.getAbsolutePath());
        obtain.replyTo = mMessenger;
        if (mActivityMessenger != null) {
            try {
                mActivityMessenger.send(obtain);
            } catch (RemoteException e5) {
                e5.printStackTrace();
            }
        }
        //setUpdateStatus(UpdateActivity.UpdateStatus.Undefined);
    }


    public void startGameUpdateChecking()
    {
        if (!mUpdateFiles.isEmpty()) {
            setUpdateStatus(UpdateActivity.UpdateStatus.DownloadGameData);
            startDataUpdating();
            return;
        }

        Log.d("UpdateService", "updateGameData()");
        Message obtain = Message.obtain(this.mInHandler, 1);
        obtain.getData().putBoolean("status", true);
        obtain.replyTo = mMessenger;
        if (mActivityMessenger != null) {
            try {
                mActivityMessenger.send(obtain);
            } catch (RemoteException e5) {
                e5.printStackTrace();
            }
        }

    }

    public void setUpdateStatus(UpdateActivity.UpdateStatus updateStatus) {
        if (updateStatus.name().length() != 0 && mUpdateStatus != updateStatus) {
            mUpdateStatus = updateStatus;
            Message obtain = Message.obtain(mInHandler, 4);
            obtain.getData().putString("status", mUpdateStatus.name());
            obtain.replyTo = mMessenger;
            Messenger messenger = mActivityMessenger;
            if (messenger != null) {
                try {
                    messenger.send(obtain);
                } catch (RemoteException e5) {
                    e5.printStackTrace();
                }
            }
        }
    }


    public void startDataUpdating()
    {
        ArrayList arrayList = new ArrayList(mUpdateFiles);
        ArrayList arrayList1 = new ArrayList(mUpdateFilesName);
        ArrayList arrayList2 = new ArrayList(mUpdateFilesSize);
        mUpdateFiles.clear();
        mUpdateFilesName.clear();
        mUpdateFilesSize.clear();
        Ref.IntRef intRef = new Ref.IntRef();
        intRef.element = 0;
        Ref.LongRef longRef1 = new Ref.LongRef();
        longRef1.element = 0;
        while(intRef.element<arrayList.size()) {
            mDownloadingStatus = true;

            String string = getExternalFilesDir(null) + "/" + arrayList.get(intRef.element);

            //Log.d("x1y2z", "Update file path: " + string.replace((CharSequence) arrayList1.get(intRef.element), "") + ", Name:" + arrayList1.get(intRef.element));

            File file = new File(getExternalFilesDir(null), string);
            file.getParentFile().mkdirs();
            if (file.exists()) {
                file.delete();
            }

            Ref.LongRef longRef = new Ref.LongRef();
            longRef.element = System.currentTimeMillis();

            Log.d("x1y2z", "startDataUpdating " + mUpdateGameDataSize + " " + mUpdateGameDataSizeUpdated);

            mDownloadingStatus = true;
            PRDownloader.download(HorizonConfig.FILES_BASE_URL + arrayList.get(intRef.element), string.replace(arrayList1.get(intRef.element).toString(), ""), String.valueOf(arrayList1.get(intRef.element))).build().setOnStartOrResumeListener(null).setOnPauseListener(null).setOnCancelListener(null).setOnProgressListener(new OnProgressListener() {
                @Override
                public void onProgress(Progress progress) {
                    mDownloadingStatus = true;
                    if(System.currentTimeMillis() - longRef.element > 100) {
                        longRef.element = System.currentTimeMillis();
                        Message obtain = Message.obtain(mInHandler, 4);
                        obtain.getData().putString("status", UpdateActivity.UpdateStatus.DownloadGameData.name());
                        obtain.getData().putBoolean("withProgress", true);
                        obtain.getData().putLong("current", longRef1.element+progress.currentBytes);
                        obtain.getData().putLong("total", mUpdateGameDataSize);
                        obtain.getData().putString("filename", (String)arrayList1.get(intRef.element));
                        obtain.getData().putLong("totalfiles", arrayList.size());
                        obtain.getData().putLong("currentfile", intRef.element);
                        if (mActivityMessenger != null) {
                            try {
                                mActivityMessenger.send(obtain);
                            } catch (RemoteException e) {
                                e.printStackTrace();
                            }
                        }
                    }

                }
            }).start(new OnDownloadListener() {
                @Override
                public void onDownloadComplete() {
                    mDownloadingStatus = false;
                    longRef1.element+=(long)arrayList2.get(intRef.element);
                    Log.d("x1y2z", "completed");
                }

                @Override
                public void onError(Error error) {
                    mDownloadingStatus = false;
                    mUpdateFiles.add(String.valueOf(arrayList.get(intRef.element)));
                    Log.d("x1y2z", "error downloadgamedata");
                }
            });

            do {
                try {
                    Thread.sleep(30);
                } catch (InterruptedException e) {
                    e.printStackTrace();
                }
            } while (mDownloadingStatus);


            intRef.element++;

        }

        mDownloadingStatus = false;

        Log.d("UpdateService", "updateGameData()");
        Message obtain = Message.obtain(this.mInHandler, 1);
        obtain.getData().putBoolean("status", true);
        obtain.replyTo = mMessenger;
        if (mActivityMessenger != null) {
            try {
                mActivityMessenger.send(obtain);
            } catch (RemoteException e5) {
                e5.printStackTrace();
            }
        }
    }

    public void downloadGame()
    {
        Log.d("UpdateService", "downloadGame");
        mDownloadingStatus = true;

        File file = new File(getExternalFilesDir(null) + "/download/update.apk");
        if (file.exists()) {
            file.delete();
        }

        Ref.LongRef longRef = new Ref.LongRef();
        longRef.element = System.currentTimeMillis();

        mDownloadingStatus = true;
        PRDownloader.download(mUpdateGameURL, getExternalFilesDir(null) + "/download", "update.apk").build().setOnStartOrResumeListener(null).setOnPauseListener(null).setOnCancelListener(null).setOnProgressListener(new OnProgressListener() {
            @Override
            public void onProgress(Progress progress) {
                mDownloadingStatus = true;
                if(System.currentTimeMillis() - longRef.element > 100) {
                    longRef.element = System.currentTimeMillis();
                    Message obtain = Message.obtain(mInHandler, 4);
                    obtain.getData().putString("status", UpdateActivity.UpdateStatus.DownloadGame.name());
                    obtain.getData().putBoolean("withProgress", true);
                    obtain.getData().putLong("current", progress.currentBytes);
                    obtain.getData().putLong("total", progress.totalBytes);
                    obtain.getData().putString("filename", "update.apk");
                    obtain.getData().putLong("totalfiles", 1);
                    obtain.getData().putLong("currentfile", 1);
                    if (mActivityMessenger != null) {
                        try {
                            mActivityMessenger.send(obtain);
                        } catch (RemoteException e) {
                            e.printStackTrace();
                        }
                    }
                }

            }
        }).start(new OnDownloadListener() {
            @Override
            public void onDownloadComplete() {
                Message obtain = Message.obtain(UpdateService.this.mInHandler, 2);
                obtain.getData().putBoolean("status", true);
                obtain.getData().putString("apkPath", file.getAbsolutePath());
                obtain.replyTo = mMessenger;
                if (mActivityMessenger != null) {
                    try {
                        mActivityMessenger.send(obtain);
                    } catch (RemoteException e5) {
                        e5.printStackTrace();
                    }
                }
                setUpdateStatus(UpdateActivity.UpdateStatus.Undefined);
                mDownloadingStatus = false;
                mDownloadGameRetries = 0;
                Log.d("x1y2z", "completed");
            }

            @Override
            public void onError(Error error) {
                mDownloadingStatus = false;
                Log.e("HorizonRP", "downloadgame error (retry " + mDownloadGameRetries + "): " + error);
                if (mDownloadGameRetries < 3) {
                    mDownloadGameRetries++;
                    downloadGame();
                } else {
                    Log.e("HorizonRP", "giving up game download after retries; reenter launcher to try again");
                }
            }
        });

        do {
            try {
                Thread.sleep(30);
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        } while (mDownloadingStatus);

        mDownloadingStatus = false;
    }

    public boolean isGameUpdateExists() {
        PackageInfo packageInfo = null;
        try {
            packageInfo = getPackageManager().getPackageInfo(getPackageName(), PackageManager.GET_ACTIVITIES);
        } catch (PackageManager.NameNotFoundException e) {
            e.printStackTrace();
        }
        if (packageInfo == null) {
            Log.e("UpdateService", "Unable to read the installed Horizon RP package version");
            return false;
        }
        Log.d("x1y2z", "isGameUpdateExists -> currentVersion " + packageInfo.versionCode + " | mUpdateVersion " + this.mUpdateVersion);
        // Horizon RP: the upstream channel versionCode (159) lives in a
        // different numbering space than our builds (21xx) and is signed by
        // a different key, so it must never trigger an APK update. Only a
        // strictly NEWER channel build would count — and even then the
        // signature would not match, so we simply never self-update the APK.
        return false;
    }

    private void sendLoadingScreen(boolean unpacking, String filename, long current, long total) {
        new Thread(new Runnable() {
            public void run() {
                Message obtain = Message.obtain(UpdateService.this.mInHandler, 4);
                obtain.getData().putString("status", UpdateActivity.UpdateStatus.CheckUpdate.name());
                obtain.getData().putBoolean("withProgress", true);
                obtain.getData().putString("filename", filename);
                obtain.getData().putBoolean("unpacking", unpacking);
                obtain.getData().putLong("current", current);
                obtain.getData().putLong("total", total);
                obtain.replyTo = mMessenger;
                if (mActivityMessenger != null) {
                    try {
                        mActivityMessenger.send(obtain);
                    } catch (RemoteException e5) {
                        e5.printStackTrace();
                    }
                }
            }
        }).start();
    }


}
