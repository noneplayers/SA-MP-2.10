package com.samp.mobile.launcher.util;

import android.app.Dialog;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.Window;
import android.view.WindowManager;

/** Applies a screen-bounded size to launcher dialogs on short landscape displays. */
public final class DialogSizer {
    private DialogSizer() { }

    public static void fitToScreen(Dialog dialog, int preferredHeightDp) {
        if (dialog == null) return;
        Window window = dialog.getWindow();
        if (window == null) return;

        DisplayMetrics metrics = new DisplayMetrics();
        WindowManager manager = window.getWindowManager();
        if (manager == null) return;
        manager.getDefaultDisplay().getMetrics(metrics);

        int margin = Math.round(20f * metrics.density);
        int width = Math.min(metrics.widthPixels - margin * 2, Math.round(560f * metrics.density));
        int availableHeight = metrics.heightPixels - margin * 2;
        int height = Math.min(availableHeight, Math.round(preferredHeightDp * metrics.density));
        window.setLayout(Math.max(1, width), Math.max(1, height));
        window.setGravity(Gravity.CENTER);
        window.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
    }
}
