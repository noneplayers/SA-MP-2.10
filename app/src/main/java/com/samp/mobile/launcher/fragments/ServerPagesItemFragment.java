package com.samp.mobile.launcher.fragments;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import androidx.recyclerview.widget.SimpleItemAnimator;

import com.joom.paranoid.Obfuscate;
import com.samp.mobile.R;
import com.samp.mobile.launcher.MainActivity;
import com.samp.mobile.launcher.adapters.FavouriteServerAdapter;

@Obfuscate
public class ServerPagesItemFragment extends Fragment {
    private int pagePosition;

    public static ServerPagesItemFragment newInstance(int page) {
        ServerPagesItemFragment fragment = new ServerPagesItemFragment();
        Bundle args = new Bundle();
        args.putInt("page", page);
        fragment.setArguments(args);
        return fragment;
    }

    public int getPage() {
        return pagePosition;
    }

    @Override
    public void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (getArguments() != null) {
            pagePosition = getArguments().getInt("page", 0);
        }
    }

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        ((MainActivity) requireActivity()).hideKeyboard(requireActivity());
        View view = inflater.inflate(R.layout.fragment_favorite, container, false);
        RecyclerView recycler = view.findViewById(R.id.server_recycler);
        if (recycler.getItemAnimator() instanceof SimpleItemAnimator) {
            ((SimpleItemAnimator) recycler.getItemAnimator()).setSupportsChangeAnimations(false);
        }
        recycler.setLayoutManager(new LinearLayoutManager(view.getContext()));
        recycler.setAdapter(new FavouriteServerAdapter(requireActivity()));
        return view;
    }
}
