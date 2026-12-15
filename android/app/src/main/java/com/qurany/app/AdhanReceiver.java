package com.qurany.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Penerima alarm azan dan peristiwa sistem.
 *
 * Pengaturan per waktu salat: suara adzan, notifikasi salat, getar.
 * Bawaan notifikasi dan getar nyala, suara mati. Restart, ganti
 * zona waktu, jam diubah,
 * dan aplikasi diperbarui: jadwalkan ulang dari simpanan.
 */
public class AdhanReceiver extends BroadcastReceiver {

    public static final String ACTION_FIRE = "com.qurany.app.ADHAN_FIRE";
    public static final String EXTRA_ID = "id";
    public static final String EXTRA_LABEL = "label";
    public static final String EXTRA_TIME_LABEL = "timeLabel";
    public static final String EXTRA_FAJR = "fajr";
    public static final String EXTRA_SOUND = "sound";
    public static final String EXTRA_NOTIFY = "notify";
    public static final String EXTRA_VIBRATE = "vibrate";

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent == null ? null : intent.getAction();
        if (ACTION_FIRE.equals(action)) {
            String label = intent.getStringExtra(EXTRA_LABEL);
            String timeLabel = intent.getStringExtra(EXTRA_TIME_LABEL);
            boolean fajr = intent.getBooleanExtra(EXTRA_FAJR, false);
            boolean sound = intent.getBooleanExtra(EXTRA_SOUND, false);
            boolean notify = intent.getBooleanExtra(EXTRA_NOTIFY, true);
            boolean vibrate = intent.getBooleanExtra(EXTRA_VIBRATE, true);
            if (label == null) {
                label = "Salat";
            }
            if (timeLabel == null) {
                timeLabel = "";
            }
            if (!sound) {
                if (notify) {
                    AdhanService.postNotifyOnly(context, label, timeLabel, vibrate);
                } else if (vibrate) {
                    AdhanService.vibrateOnly(context);
                }
                return;
            }
            Intent service = new Intent(context, AdhanService.class);
            service.setAction(AdhanService.ACTION_PLAY);
            service.putExtra(AdhanService.EXTRA_LABEL, label);
            service.putExtra(AdhanService.EXTRA_TIME_LABEL, timeLabel);
            service.putExtra(AdhanService.EXTRA_FAJR, fajr);
            service.putExtra(AdhanService.EXTRA_VIBRATE, vibrate);
            // minSdk 26, startForegroundService selalu tersedia.
            // Pengecualian latar belakang berlaku karena dipicu alarm
            // tepat waktu yang dipasang pengguna sendiri.
            context.startForegroundService(service);
            return;
        }

        if (
            Intent.ACTION_BOOT_COMPLETED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
        ) {
            AdhanScheduler.rescheduleStored(context);
        }
    }
}
