package com.qurany.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;

/**
 * Pemutar azan dan notifikasi waktu salat.
 *
 * Dua jalur:
 * - Bunyi nyala: foreground service memutar azan penuh (Subuh pakai
 *   file Subuh, lainnya file biasa) dengan notifikasi nama salat,
 *   jam, dan tombol Berhenti. Layar terkunci tetap bunyi.
 * - Bunyi mati: notifikasi biasa saja bila notifikasi salatnya
 *   nyala. Getar mengikuti pengaturan per waktu salat.
 */
public class AdhanService extends Service {

    public static final String ACTION_PLAY = "com.qurany.app.ADHAN_PLAY";
    public static final String ACTION_STOP = "com.qurany.app.ADHAN_STOP";
    public static final String ACTION_NOTIFY_ONLY = "com.qurany.app.ADHAN_NOTIFY_ONLY";

    public static final String EXTRA_LABEL = "label";
    public static final String EXTRA_TIME_LABEL = "timeLabel";
    public static final String EXTRA_FAJR = "fajr";
    public static final String EXTRA_VIBRATE = "vibrate";

    private static final String CHANNEL_ID = "adhan";
    // Kanal terpisah tanpa getar: di Android 8 ke atas getar
    // notifikasi diatur kanal, bukan per notifikasi.
    private static final String CHANNEL_ID_NO_VIBRATE = "adhan_tanpa_getar";
    private static final int NOTIFICATION_ID = 4201;
    private static final int NOTIFY_ONLY_BASE_ID = 4300;

    // Keadaan bunyi untuk tombol Berhenti di aplikasi: tombol hanya
    // tampil pas azan benar-benar bunyi.
    private static volatile boolean playing = false;
    private static volatile String playingLabel = "";

    public static boolean isPlaying() {
        return playing;
    }

    public static String playingLabel() {
        return playingLabel;
    }

    private MediaPlayer player;
    private PowerManager.WakeLock wakeLock;
    private AudioManager audioManager;
    private AudioFocusRequest focusRequest;

    public static boolean notificationsGranted(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            return true;
        }
        return context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
            == PackageManager.PERMISSION_GRANTED;
    }

    public static void ensureChannel(Context context) {
        NotificationManager manager =
            (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) {
            return;
        }
        if (manager.getNotificationChannel(CHANNEL_ID) == null) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "Alarm azan",
                NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("Notifikasi waktu salat dan bunyi azan Alqurany.");
            // Suara azan dari pemutar sendiri, bukan bunyi notifikasi.
            channel.setSound(null, null);
            channel.enableVibration(true);
            channel.setVibrationPattern(new long[] {0, 400, 200, 400});
            manager.createNotificationChannel(channel);
        }
        if (manager.getNotificationChannel(CHANNEL_ID_NO_VIBRATE) == null) {
            NotificationChannel quiet = new NotificationChannel(
                CHANNEL_ID_NO_VIBRATE,
                "Alarm azan tanpa getar",
                NotificationManager.IMPORTANCE_HIGH
            );
            quiet.setDescription("Notifikasi waktu salat Alqurany tanpa getar.");
            quiet.setSound(null, null);
            quiet.enableVibration(false);
            manager.createNotificationChannel(quiet);
        }
    }

    /** Getar saja, untuk waktu salat yang notifikasinya mati. */
    public static void vibrateOnly(Context context) {
        Vibrator vibrator;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager manager =
                (VibratorManager) context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            vibrator = manager == null ? null : manager.getDefaultVibrator();
        } else {
            vibrator = (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
        }
        if (vibrator != null && vibrator.hasVibrator()) {
            vibrator.vibrate(
                VibrationEffect.createWaveform(new long[] {0, 400, 200, 400}, -1)
            );
        }
    }

    /** Notifikasi biasa tanpa bunyi azan, untuk saklar yang mati. */
    public static void postNotifyOnly(Context context, String label, String timeLabel, boolean vibrate) {
        if (!notificationsGranted(context)) {
            return;
        }
        ensureChannel(context);
        NotificationManager manager =
            (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) {
            return;
        }
        int id = NOTIFY_ONLY_BASE_ID + Math.abs((label + timeLabel).hashCode() % 100);
        manager.notify(id, buildNotification(context, label, timeLabel, false, vibrate));
    }

    private static Notification buildNotification(
        Context context,
        String label,
        String timeLabel,
        boolean playing,
        boolean vibrate
    ) {
        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent open = PendingIntent.getActivity(
            context,
            0,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder builder = new Notification.Builder(context, vibrate ? CHANNEL_ID : CHANNEL_ID_NO_VIBRATE)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle("Waktu " + label + (timeLabel.isEmpty() ? "" : " " + timeLabel))
            .setContentText(
                playing
                    ? "Azan " + label + " sedang berkumandang."
                    : "Sudah masuk waktu " + label + "."
            )
            .setContentIntent(open)
            .setCategory(Notification.CATEGORY_ALARM)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setAutoCancel(!playing);

        if (playing) {
            Intent stopIntent = new Intent(context, AdhanService.class);
            stopIntent.setAction(ACTION_STOP);
            PendingIntent stop = PendingIntent.getService(
                context,
                1,
                stopIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            builder
                .setOngoing(true)
                .addAction(
                    new Notification.Action.Builder(null, "Berhenti", stop).build()
                );
        }
        return builder.build();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? ACTION_PLAY : intent.getAction();
        if (ACTION_STOP.equals(action)) {
            stopPlayback();
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
            return START_NOT_STICKY;
        }

        String label = intent == null ? "Salat" : intent.getStringExtra(EXTRA_LABEL);
        String timeLabel = intent == null ? "" : intent.getStringExtra(EXTRA_TIME_LABEL);
        boolean fajr = intent != null && intent.getBooleanExtra(EXTRA_FAJR, false);
        boolean vibrate = intent == null || intent.getBooleanExtra(EXTRA_VIBRATE, true);
        if (label == null) {
            label = "Salat";
        }
        if (timeLabel == null) {
            timeLabel = "";
        }

        ensureChannel(this);
        Notification notification = buildNotification(this, label, timeLabel, true, vibrate);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
            );
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }

        playAdhan(fajr, label);
        return START_NOT_STICKY;
    }

    private void playAdhan(boolean fajr, String label) {
        stopPlayback();

        PowerManager power = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (power != null) {
            wakeLock = power.newWakeLock(
                PowerManager.PARTIAL_WAKE_LOCK,
                "Alqurany:adhan"
            );
            // Azan terpanjang sekitar 3,5 menit, kunci CPU 5 menit.
            wakeLock.acquire(5 * 60 * 1000L);
        }

        audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        AudioAttributes attributes = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
            .build();
        if (audioManager != null) {
            focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                .setAudioAttributes(attributes)
                .build();
            audioManager.requestAudioFocus(focusRequest);
        }

        int resource = fajr ? R.raw.azan_subuh : R.raw.azan_biasa;
        player = MediaPlayer.create(this, resource, attributes, 0);
        if (player == null) {
            playing = false;
            playingLabel = "";
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
            return;
        }
        playing = true;
        playingLabel = label;
        player.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
        player.setOnCompletionListener(mp -> {
            stopPlayback();
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
        });
        player.setOnErrorListener((mp, what, extra) -> {
            stopPlayback();
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
            return true;
        });
        player.start();
    }

    private void stopPlayback() {
        playing = false;
        playingLabel = "";
        if (player != null) {
            try {
                if (player.isPlaying()) {
                    player.stop();
                }
            } catch (IllegalStateException ignored) {
                // Pemutar sudah berhenti, lanjut bersih-bersih.
            }
            player.release();
            player = null;
        }
        if (audioManager != null && focusRequest != null) {
            audioManager.abandonAudioFocusRequest(focusRequest);
            focusRequest = null;
        }
        if (wakeLock != null && wakeLock.isHeld()) {
            wakeLock.release();
        }
        wakeLock = null;
    }

    @Override
    public void onDestroy() {
        stopPlayback();
        super.onDestroy();
    }
}
