package com.qurany.app;

import android.Manifest;
import android.content.Intent;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.ArrayList;
import org.json.JSONException;

/**
 * Jembatan JS ke {@link MurotalService} (foreground service murotal).
 *
 * Plugin ini hanya meneruskan perintah dan keadaan; seluruh pemutaran
 * ada di service supaya tetap jalan saat aplikasi ditutup atau layar
 * mati. Keadaan service diteruskan ke JS lewat event "state".
 */
@CapacitorPlugin(
    name = "Murotal",
    permissions = {
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
    }
)
public class MurotalPlugin extends Plugin {

    private final MurotalService.StateListener stateListener = (playing, verse, chapter, active) -> {
        JSObject data = new JSObject();
        data.put("playing", playing);
        data.put("verse", verse);
        data.put("chapter", chapter);
        data.put("background", true);
        data.put("active", active);
        notifyListeners("state", data);
    };

    @Override
    public void load() {
        MurotalService.setStateListener(stateListener);
    }

    @Override
    protected void handleOnDestroy() {
        MurotalService.clearStateListener(stateListener);
    }

    /**
     * Listener yang baru dipasang (misalnya aplikasi dibuka lagi saat
     * murotal latar belakang masih jalan) langsung menerima keadaan
     * terakhir, bukan menunggu ganti ayat berikutnya.
     */
    @Override
    @PluginMethod(returnType = PluginMethod.RETURN_NONE)
    public void addListener(PluginCall call) {
        super.addListener(call);
        if ("state".equals(call.getString("eventName"))) {
            MurotalService.StateSnapshot snapshot = MurotalService.currentSnapshot();
            if (snapshot != null) {
                stateListener.onState(snapshot.playing, snapshot.verse, snapshot.chapter, true);
            }
        }
    }

    @PluginMethod
    public void start(PluginCall call) {
        // Izin notifikasi runtime Android 13+ diminta dulu saat start.
        // Apa pun jawabannya, pemutaran tetap dimulai di callback:
        // izin ditolak hanya berarti notifikasi tidak tampil di laci,
        // murotalnya sendiri tetap bunyi di latar belakang.
        if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            getPermissionState("notifications") != PermissionState.GRANTED
        ) {
            requestPermissionForAlias("notifications", call, "notificationPermissionCallback");
            return;
        }
        startService(call);
    }

    @PermissionCallback
    public void notificationPermissionCallback(PluginCall call) {
        startService(call);
    }

    private void startService(PluginCall call) {
        Integer chapter = call.getInt("chapter");
        String chapterName = call.getString("chapterName", "");
        String reciterName = call.getString("reciterName", "");
        Integer startVerse = call.getInt("startVerse", 1);
        JSArray urlsArray = call.getArray("urls");

        if (chapter == null || chapter < 1 || chapter > 114) {
            call.reject("Nomor surah tidak valid.");
            return;
        }
        if (urlsArray == null || urlsArray.length() == 0) {
            call.reject("Daftar URL murotal kosong.");
            return;
        }

        ArrayList<String> urls = new ArrayList<>();
        try {
            for (int i = 0; i < urlsArray.length(); i++) {
                String url = urlsArray.getString(i);
                if (url == null || url.isEmpty()) {
                    call.reject("URL murotal ayat " + (i + 1) + " kosong.");
                    return;
                }
                urls.add(url);
            }
        } catch (JSONException e) {
            call.reject("Daftar URL murotal tidak valid.", e);
            return;
        }

        int firstVerse = startVerse == null ? 1 : startVerse;
        if (firstVerse < 1) {
            firstVerse = 1;
        }
        if (firstVerse > urls.size()) {
            firstVerse = urls.size();
        }

        Intent intent = new Intent(getContext(), MurotalService.class);
        intent.setAction(MurotalService.ACTION_START);
        intent.putExtra(MurotalService.EXTRA_CHAPTER, chapter);
        intent.putExtra(MurotalService.EXTRA_CHAPTER_NAME, chapterName);
        intent.putExtra(MurotalService.EXTRA_RECITER_NAME, reciterName);
        intent.putExtra(MurotalService.EXTRA_START_VERSE, firstVerse);
        intent.putStringArrayListExtra(MurotalService.EXTRA_URLS, urls);

        try {
            // minSdk 26, jadi startForegroundService selalu tersedia.
            // Service wajib memanggil startForeground segera; itu
            // dilakukan di awal onStartCommand.
            getContext().startForegroundService(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Gagal memulai murotal latar belakang.", e);
        }
    }

    @PluginMethod
    public void pause(PluginCall call) {
        sendCommand(call, MurotalService.ACTION_PAUSE);
    }

    @PluginMethod
    public void resume(PluginCall call) {
        sendCommand(call, MurotalService.ACTION_RESUME);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        sendCommand(call, MurotalService.ACTION_STOP);
    }

    @PluginMethod
    public void next(PluginCall call) {
        sendCommand(call, MurotalService.ACTION_NEXT);
    }

    @PluginMethod
    public void previous(PluginCall call) {
        sendCommand(call, MurotalService.ACTION_PREVIOUS);
    }

    private void sendCommand(PluginCall call, String action) {
        // Service tidak jalan: perintah apa pun adalah no-op, bukan
        // error, dan tidak boleh menghidupkan service hanya untuk
        // langsung dijeda atau dihentikan.
        if (!MurotalService.isRunning()) {
            call.resolve();
            return;
        }
        Intent intent = new Intent(getContext(), MurotalService.class);
        intent.setAction(action);
        try {
            getContext().startForegroundService(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Gagal mengirim perintah murotal.", e);
        }
    }
}
