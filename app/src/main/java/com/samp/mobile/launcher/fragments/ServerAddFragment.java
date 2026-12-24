package com.samp.mobile.launcher.fragments;

import android.app.Activity;
import android.app.Dialog;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.Toast;

import com.joom.paranoid.Obfuscate;
import com.samp.mobile.R;
import com.samp.mobile.launcher.adapters.FavouriteServerAdapter;
import com.samp.mobile.launcher.config.HorizonConfig;
import com.samp.mobile.launcher.util.ButtonAnimator;
import com.samp.mobile.launcher.util.DialogSizer;

@Obfuscate
public class ServerAddFragment extends Dialog {
    private final Activity activity;

    public ServerAddFragment(Activity activity, FavouriteServerAdapter ignoredAdapter) {
        super(activity);
        this.activity = activity;
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.alertdialog_addserver);

        EditText address = findViewById(R.id.server_host);
        address.setText(HorizonConfig.SERVER_IP + ":" + HorizonConfig.SERVER_PORT);
        address.setEnabled(false);
        address.setFocusable(false);

        View done = findViewById(R.id.server_add);
        done.setOnTouchListener(new ButtonAnimator(getContext(), done));
        done.setOnClickListener(view -> dismiss());

        ImageView close = findViewById(R.id.server_close);
        close.setOnTouchListener(new ButtonAnimator(getContext(), close));
        close.setOnClickListener(view -> dismiss());
    }

    @Override
    public void show() {
        super.show();
        DialogSizer.fitToScreen(this, 340);
    }
}
