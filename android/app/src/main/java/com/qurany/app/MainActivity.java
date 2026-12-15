package com.qurany.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Plugin native custom harus didaftarkan sebelum
        // super.onCreate, karena BridgeActivity memuat bridge dan
        // daftar plugin di dalam onCreate-nya.
        registerPlugin(MurotalPlugin.class);
        registerPlugin(SharePlugin.class);
        registerPlugin(AdhanPlugin.class);
        registerPlugin(CompassPlugin.class);
        registerPlugin(LocationPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
