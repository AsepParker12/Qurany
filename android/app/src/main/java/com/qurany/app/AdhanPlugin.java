package com.qurany.app;

import android.Manifest;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/**
 * Jembatan JS ke alarm azan native.
 *
 * JS menghitung jadwal beberapa hari ke depan dari wilayah tersimpan
 * (metode Kemenag) lalu menyerahkannya ke sini. Notifikasi waktu
 * salat selalu dijadwalkan, bunyi azan mengikuti saklar per waktu.
 */
@CapacitorPlugin(
    name = "Adhan",
    permissions = {
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
    }
)
public class AdhanPlugin extends Plugin {

    @PluginMethod
    public void schedule(PluginCall call) {
        JSArray alarms = call.getArray("alarms");
        if (alarms == null) {
            call.reject("Daftar alarm azan kosong.");
            return;
        }
        // Kegagalan native apa pun jadi penolakan panggilan, bukan
        // crash proses. Penjadwalan jalan otomatis tiap aplikasi
        // dibuka, jadi satu pengecualian di sini dulu membuat
        // aplikasi keluar sendiri sesaat sesudah Beranda tampil.
        try {
            int scheduled = AdhanScheduler.scheduleAll(getContext(), alarms);
            JSObject result = new JSObject();
            result.put("scheduled", scheduled);
            result.put("exactAlarmGranted", AdhanScheduler.canScheduleExact(getContext()));
            result.put("notificationsGranted", AdhanService.notificationsGranted(getContext()));
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Alarm azan gagal dijadwalkan.", e);
        }
    }

    @PluginMethod
    public void cancelAll(PluginCall call) {
        try {
            AdhanScheduler.cancelAll(getContext());
            call.resolve();
        } catch (Exception e) {
            call.reject("Alarm azan gagal dibatalkan.", e);
        }
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
      try {
        JSObject result = new JSObject();
        result.put("exactAlarmGranted", AdhanScheduler.canScheduleExact(getContext()));
        result.put("notificationsGranted", AdhanService.notificationsGranted(getContext()));
        result.put("scheduledCount", AdhanScheduler.storedCount(getContext()));
        result.put("nextTriggerMillis", AdhanScheduler.nextTriggerMillis(getContext()));
        result.put("playing", AdhanService.isPlaying());
        result.put("playingLabel", AdhanService.playingLabel());
        call.resolve(result);
      } catch (Exception e) {
        call.reject("Status alarm azan gagal dibaca.", e);
      }
    }

    @PluginMethod
    public void requestNotifications(PluginCall call) {
        if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && getPermissionState("notifications") != PermissionState.GRANTED
        ) {
            requestPermissionForAlias("notifications", call, "notificationCallback");
            return;
        }
        JSObject result = new JSObject();
        result.put("notificationsGranted", AdhanService.notificationsGranted(getContext()));
        call.resolve(result);
    }

    @PermissionCallback
    public void notificationCallback(PluginCall call) {
        JSObject result = new JSObject();
        result.put("notificationsGranted", AdhanService.notificationsGranted(getContext()));
        call.resolve(result);
    }

    /** Buka layar izin alarm tepat waktu Android. */
    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Intent intent = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
            intent.setData(Uri.parse("package:" + getContext().getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            try {
                getContext().startActivity(intent);
                call.resolve();
                return;
            } catch (Exception ignored) {
                // Lanjut ke pengaturan aplikasi di bawah.
            }
        }
        openAppSettings(call);
    }

    /** Cadangan bila layar alarm tepat waktu tidak bisa dibuka. */
    private void openAppSettings(PluginCall call) {
        Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        intent.setData(Uri.parse("package:" + getContext().getPackageName()));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            getContext().startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Pengaturan aplikasi tidak bisa dibuka.", e);
        }
    }

    /** Tes bunyi azan sekarang, tanpa menunggu waktu salat. */
    @PluginMethod
    public void test(PluginCall call) {
        boolean fajr = Boolean.TRUE.equals(call.getBoolean("fajr", false));
        String label = call.getString("label", fajr ? "Subuh" : "Zuhur");
        Intent service = new Intent(getContext(), AdhanService.class);
        service.setAction(AdhanService.ACTION_PLAY);
        service.putExtra(AdhanService.EXTRA_LABEL, label);
        service.putExtra(AdhanService.EXTRA_TIME_LABEL, "");
        service.putExtra(AdhanService.EXTRA_FAJR, fajr);
        try {
            getContext().startForegroundService(service);
            call.resolve();
        } catch (Exception e) {
            call.reject("Tes azan gagal dimulai.", e);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        boolean wasPlaying = AdhanService.isPlaying();
        Intent service = new Intent(getContext(), AdhanService.class);
        service.setAction(AdhanService.ACTION_STOP);
        try {
            getContext().startService(service);
        } catch (Exception ignored) {
            // Service tidak jalan, berhenti adalah no-op.
        }
        JSObject result = new JSObject();
        result.put("wasPlaying", wasPlaying);
        call.resolve(result);
    }
}
