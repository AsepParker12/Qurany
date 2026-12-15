package com.qurany.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.util.Log;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/**
 * Foreground service murotal latar belakang.
 *
 * Memutar MP3 per ayat secara streaming, ayat berikutnya dimuat lebih
 * dulu dengan MediaPlayer kedua dan dipasang lewat setNextMediaPlayer
 * supaya ganti ayat tidak menunggu muat. Service hanya hidup selama
 * mode latar belakang dipakai: selesai satu surah atau tombol Berhenti
 * ditekan, service mati dan notifikasi hilang.
 *
 * Semua callback MediaPlayer dan MediaSession berjalan di main thread
 * (player dibuat di main thread), jadi keadaan di bawah tidak perlu
 * sinkronisasi tambahan selain penanda statis untuk plugin.
 */
public class MurotalService extends Service {

    private static final String TAG = "MurotalService";
    private static final String CHANNEL_ID = "murotal";
    private static final int NOTIFICATION_ID = 1001;
    private static final long WAKE_LOCK_TIMEOUT_MS = 30L * 60L * 1000L;
    private static final float DUCK_VOLUME = 0.2f;

    public static final String ACTION_START = "com.qurany.app.murotal.START";
    public static final String ACTION_PAUSE = "com.qurany.app.murotal.PAUSE";
    public static final String ACTION_RESUME = "com.qurany.app.murotal.RESUME";
    public static final String ACTION_STOP = "com.qurany.app.murotal.STOP";
    public static final String ACTION_NEXT = "com.qurany.app.murotal.NEXT";
    public static final String ACTION_PREVIOUS = "com.qurany.app.murotal.PREVIOUS";

    public static final String EXTRA_CHAPTER = "chapter";
    public static final String EXTRA_CHAPTER_NAME = "chapterName";
    public static final String EXTRA_RECITER_NAME = "reciterName";
    public static final String EXTRA_START_VERSE = "startVerse";
    public static final String EXTRA_URLS = "urls";

    /** Keadaan yang diteruskan ke plugin, lalu ke JS sebagai event "state". */
    public interface StateListener {
        // active false: service berhenti (tombol Berhenti di
        // notifikasi atau surah selesai), bukan sekadar jeda.
        void onState(boolean playing, int verse, int chapter, boolean active);
    }

    public static final class StateSnapshot {

        public final boolean playing;
        public final int verse;
        public final int chapter;

        StateSnapshot(boolean playing, int verse, int chapter) {
            this.playing = playing;
            this.verse = verse;
            this.chapter = chapter;
        }
    }

    private static volatile StateListener stateListener;
    private static volatile MurotalService instance;

    public static void setStateListener(StateListener listener) {
        stateListener = listener;
    }

    public static void clearStateListener(StateListener listener) {
        if (stateListener == listener) {
            stateListener = null;
        }
    }

    public static boolean isRunning() {
        MurotalService service = instance;
        return service != null && !service.stopping;
    }

    public static StateSnapshot currentSnapshot() {
        MurotalService service = instance;
        if (service == null || service.stopping || service.urls.isEmpty()) {
            return null;
        }
        return new StateSnapshot(service.isEffectivelyPlaying(), service.currentIndex + 1, service.chapter);
    }

    private final List<String> urls = new ArrayList<>();
    private int chapter = 0;
    private String chapterName = "";
    private String reciterName = "";
    private int currentIndex = 0;

    private MediaPlayer currentPlayer;
    private boolean currentPrepared = false;
    private MediaPlayer nextPlayer;
    private boolean nextPrepared = false;
    private int nextIndex = -1;
    private int errorRetryIndex = -1;

    private boolean userWantsPlay = false;
    private boolean focusPaused = false;
    private boolean resumeOnFocusGain = false;
    private boolean ducked = false;
    private boolean foreground = false;
    private boolean stopping = false;
    private int latestStartId = 0;

    private NotificationManager notificationManager;
    private AudioManager audioManager;
    private AudioFocusRequest audioFocusRequest;
    private MediaSession mediaSession;
    private PowerManager.WakeLock wakeLock;

    private final BroadcastReceiver noisyReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            // Headphone dicabut atau Bluetooth putus: jeda, jangan
            // tiba-tiba bunyi keras dari speaker.
            if (AudioManager.ACTION_AUDIO_BECOMING_NOISY.equals(intent.getAction())) {
                pausePlayback();
            }
        }
    };

    private final AudioManager.OnAudioFocusChangeListener focusChangeListener = focusChange -> {
        switch (focusChange) {
            case AudioManager.AUDIOFOCUS_LOSS:
                // Kehilangan fokus permanen (misalnya aplikasi lain
                // mengambil alih): jeda dan jangan lanjut sendiri.
                resumeOnFocusGain = false;
                focusPaused = true;
                restoreVolume();
                pausePlayerOnly();
                updateAll();
                break;
            case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT:
                // Jeda sementara (misalnya panggilan masuk): lanjut
                // sendiri sesudah fokus kembali bila sebelumnya jalan.
                if (userWantsPlay) {
                    resumeOnFocusGain = true;
                }
                focusPaused = true;
                pausePlayerOnly();
                updateAll();
                break;
            case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK:
                ducked = true;
                applyVolume();
                break;
            case AudioManager.AUDIOFOCUS_GAIN:
                focusPaused = false;
                restoreVolume();
                if (resumeOnFocusGain && userWantsPlay && currentPlayer != null && currentPrepared) {
                    startPlayerOnly();
                }
                resumeOnFocusGain = false;
                updateAll();
                break;
            default:
                break;
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
        notificationManager = getSystemService(NotificationManager.class);
        audioManager = getSystemService(AudioManager.class);
        createNotificationChannel();
        createMediaSession();
        PowerManager powerManager = getSystemService(PowerManager.class);
        if (powerManager != null) {
            wakeLock = powerManager.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Qurany:Murotal");
            wakeLock.setReferenceCounted(false);
        }
        IntentFilter noisyFilter = new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(noisyReceiver, noisyFilter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            registerReceiver(noisyReceiver, noisyFilter);
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        latestStartId = startId;
        String action = intent == null ? null : intent.getAction();

        if (action == null) {
            // Service tidak pernah dihidupkan ulang tanpa data
            // (START_NOT_STICKY), ini hanya pengaman.
            if (urls.isEmpty()) {
                stopSelf(startId);
            } else {
                ensureForeground();
            }
            return START_NOT_STICKY;
        }

        if (stopping && !ACTION_START.equals(action)) {
            // Perintah basi sesudah Berhenti: penuhi kewajiban
            // startForeground lalu tetap mati.
            ensureForeground();
            stopForegroundAndSelf();
            return START_NOT_STICKY;
        }

        switch (action) {
            case ACTION_START: {
                stopping = false;
                chapter = intent.getIntExtra(EXTRA_CHAPTER, 0);
                chapterName = intent.getStringExtra(EXTRA_CHAPTER_NAME);
                reciterName = intent.getStringExtra(EXTRA_RECITER_NAME);
                ArrayList<String> newUrls = intent.getStringArrayListExtra(EXTRA_URLS);
                urls.clear();
                if (newUrls != null) {
                    urls.addAll(newUrls);
                }
                int startVerse = intent.getIntExtra(EXTRA_START_VERSE, 1);
                int startIndex = Math.max(0, Math.min(startVerse - 1, urls.size() - 1));
                userWantsPlay = true;
                focusPaused = false;
                resumeOnFocusGain = false;
                errorRetryIndex = -1;
                // Wajib segera sesudah startForegroundService, sebelum
                // streaming ayat pertama selesai dimuat.
                ensureForeground();
                if (urls.isEmpty()) {
                    stopAndSelf();
                    break;
                }
                requestAudioFocus();
                // start saat service sudah jalan: daftar lama dibuang,
                // mulai lagi dari startVerse.
                playVerse(startIndex);
                break;
            }
            case ACTION_PAUSE:
                ensureForeground();
                pausePlayback();
                break;
            case ACTION_RESUME:
                ensureForeground();
                resumePlayback();
                break;
            case ACTION_NEXT:
                ensureForeground();
                goNext();
                break;
            case ACTION_PREVIOUS:
                ensureForeground();
                goPrevious();
                break;
            case ACTION_STOP:
            default:
                ensureForeground();
                stopAndSelf();
                break;
        }
        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        stopping = true;
        releasePlayers();
        abandonAudioFocus();
        releaseWakeLock();
        try {
            unregisterReceiver(noisyReceiver);
        } catch (IllegalArgumentException ignored) {
            // Sudah terlepas, tidak masalah.
        }
        if (mediaSession != null) {
            mediaSession.setActive(false);
            mediaSession.release();
            mediaSession = null;
        }
        if (instance == this) {
            instance = null;
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    // ---------------------------------------------------------------
    // Pemutaran per ayat
    // ---------------------------------------------------------------

    private void playVerse(int index) {
        releasePlayers();
        currentIndex = index;
        currentPrepared = false;
        currentPlayer = createPlayer(urls.get(index));
        if (currentPlayer == null) {
            onCurrentPlaybackError();
            return;
        }
        currentPlayer.prepareAsync();
        updateAll();
    }

    private MediaPlayer createPlayer(String url) {
        MediaPlayer player = new MediaPlayer();
        player.setAudioAttributes(
            new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                .build()
        );
        player.setOnPreparedListener(this::onPlayerPrepared);
        player.setOnCompletionListener(this::onPlayerCompletion);
        player.setOnErrorListener(this::onPlayerError);
        player.setOnInfoListener((mp, what, extra) -> {
            if (
                mp == currentPlayer &&
                (what == MediaPlayer.MEDIA_INFO_BUFFERING_START || what == MediaPlayer.MEDIA_INFO_BUFFERING_END)
            ) {
                updateMediaSession();
            }
            return false;
        });
        try {
            player.setDataSource(url);
        } catch (IOException | IllegalArgumentException e) {
            Log.w(TAG, "URL murotal tidak bisa dimuat: " + url, e);
            player.release();
            return null;
        }
        if (ducked) {
            player.setVolume(DUCK_VOLUME, DUCK_VOLUME);
        }
        return player;
    }

    private void prepareNext() {
        int following = currentIndex + 1;
        if (following >= urls.size() || nextPlayer != null || currentPlayer == null) {
            return;
        }
        MediaPlayer player = createPlayer(urls.get(following));
        if (player == null) {
            // Ayat berikutnya gagal disiapkan; saat ayat ini selesai,
            // onPlayerCompletion memuatnya ulang secara langsung.
            return;
        }
        nextPlayer = player;
        nextPrepared = false;
        nextIndex = following;
        player.prepareAsync();
    }

    private void onPlayerPrepared(MediaPlayer player) {
        if (player == currentPlayer) {
            currentPrepared = true;
            if (shouldPlay()) {
                startPlayerOnly();
            }
            prepareNext();
            updateAll();
        } else if (player == nextPlayer) {
            nextPrepared = true;
            if (currentPlayer != null && currentPrepared) {
                try {
                    currentPlayer.setNextMediaPlayer(player);
                } catch (IllegalStateException e) {
                    Log.w(TAG, "setNextMediaPlayer gagal, ganti ayat dimuat langsung.", e);
                }
            }
        }
        // Player lama yang sudah dilepas: callback-nya diabaikan
        // karena identitasnya tidak lagi cocok dengan field mana pun.
    }

    private void onPlayerCompletion(MediaPlayer player) {
        if (player != currentPlayer) {
            return;
        }
        int following = currentIndex + 1;
        if (following >= urls.size()) {
            finishPlayback();
            return;
        }
        if (nextPlayer != null && nextIndex == following) {
            promoteNextPlayer();
        } else {
            playVerse(following);
        }
    }

    private boolean onPlayerError(MediaPlayer player, int what, int extra) {
        if (player == nextPlayer) {
            player.release();
            nextPlayer = null;
            nextPrepared = false;
            nextIndex = -1;
            return true;
        }
        if (player == currentPlayer) {
            Log.w(TAG, "MediaPlayer error what=" + what + " extra=" + extra);
            onCurrentPlaybackError();
        }
        return true;
    }

    /**
     * Error streaming ayat aktif: coba sekali lagi ayat yang sama.
     * Gagal lagi berarti jaringan atau CDN bermasalah, jadi berhenti
     * dalam keadaan jeda di ayat itu (notifikasi tetap ada, tombol
     * Putar mencoba lagi) daripada melompati sisa surah diam-diam.
     */
    private void onCurrentPlaybackError() {
        if (errorRetryIndex != currentIndex) {
            errorRetryIndex = currentIndex;
            playVerse(currentIndex);
            return;
        }
        errorRetryIndex = -1;
        releasePlayers();
        currentPrepared = false;
        userWantsPlay = false;
        resumeOnFocusGain = false;
        abandonAudioFocus();
        updateAll();
    }

    /** Ayat berikutnya yang sudah disiapkan menjadi ayat aktif. */
    private void promoteNextPlayer() {
        MediaPlayer finished = currentPlayer;
        currentPlayer = nextPlayer;
        currentPrepared = nextPrepared;
        currentIndex = nextIndex;
        nextPlayer = null;
        nextPrepared = false;
        nextIndex = -1;
        errorRetryIndex = -1;
        if (finished != null) {
            finished.release();
        }
        if (currentPrepared) {
            // Bila setNextMediaPlayer sempat terpasang, player ini
            // mungkin sudah jalan sendiri; start() lagi tidak masalah.
            if (shouldPlay()) {
                startPlayerOnly();
            }
            prepareNext();
        }
        // Belum prepared: onPlayerPrepared yang memulai dan
        // menyiapkan ayat sesudahnya.
        updateAll();
    }

    private void releasePlayers() {
        if (currentPlayer != null) {
            currentPlayer.release();
            currentPlayer = null;
        }
        if (nextPlayer != null) {
            nextPlayer.release();
            nextPlayer = null;
        }
        currentPrepared = false;
        nextPrepared = false;
        nextIndex = -1;
    }

    // ---------------------------------------------------------------
    // Perintah putar, jeda, berhenti, ganti ayat
    // ---------------------------------------------------------------

    private void resumePlayback() {
        if (urls.isEmpty() || stopping) {
            return;
        }
        userWantsPlay = true;
        resumeOnFocusGain = false;
        requestAudioFocus();
        if (currentPlayer == null) {
            // Sesudah error streaming yang menyerah: muat ulang ayat ini.
            errorRetryIndex = -1;
            playVerse(currentIndex);
            return;
        }
        if (currentPrepared && shouldPlay()) {
            startPlayerOnly();
        }
        updateAll();
    }

    private void pausePlayback() {
        userWantsPlay = false;
        resumeOnFocusGain = false;
        pausePlayerOnly();
        abandonAudioFocus();
        updateAll();
    }

    private void goNext() {
        if (urls.isEmpty() || stopping) {
            return;
        }
        int following = currentIndex + 1;
        if (following >= urls.size()) {
            // Di ayat terakhir: tidak error, tetap di tempat.
            updateAll();
            return;
        }
        errorRetryIndex = -1;
        if (nextPlayer != null && nextIndex == following) {
            // Keadaan putar/jeda dipertahankan: next saat jeda
            // memindah ayat tanpa mulai bunyi.
            promoteNextPlayer();
        } else {
            playVerse(following);
        }
    }

    private void goPrevious() {
        if (urls.isEmpty() || stopping) {
            return;
        }
        errorRetryIndex = -1;
        if (currentIndex > 0) {
            playVerse(currentIndex - 1);
        } else if (currentPlayer != null && currentPrepared) {
            // Di ayat pertama: ulangi ayat ini dari awal.
            try {
                currentPlayer.seekTo(0);
            } catch (IllegalStateException ignored) {
                // Player sedang berganti keadaan, abaikan.
            }
            updateAll();
        } else {
            updateAll();
        }
    }

    private void finishPlayback() {
        // Surah selesai: kabari JS, lalu service mati sendiri.
        userWantsPlay = false;
        emitState(false);
        stopAndSelfInternal();
    }

    private void stopAndSelf() {
        userWantsPlay = false;
        emitState(false);
        stopAndSelfInternal();
    }

    private void stopAndSelfInternal() {
        stopping = true;
        releasePlayers();
        abandonAudioFocus();
        releaseWakeLock();
        if (mediaSession != null) {
            mediaSession.setActive(false);
        }
        stopForegroundAndSelf();
    }

    private void stopForegroundAndSelf() {
        foreground = false;
        stopForeground(STOP_FOREGROUND_REMOVE);
        if (notificationManager != null) {
            notificationManager.cancel(NOTIFICATION_ID);
        }
        stopSelf(latestStartId);
    }

    private boolean shouldPlay() {
        return userWantsPlay && !focusPaused;
    }

    private boolean isEffectivelyPlaying() {
        if (currentPlayer != null && currentPrepared) {
            try {
                if (currentPlayer.isPlaying()) {
                    return true;
                }
            } catch (IllegalStateException ignored) {
                // Anggap tidak jalan.
            }
        }
        // Sedang memuat ayat yang memang diminta jalan: bagi UI ini
        // keadaan memutar, bukan jeda.
        return shouldPlay() && currentPlayer != null && !currentPrepared;
    }

    private void startPlayerOnly() {
        if (currentPlayer == null) {
            return;
        }
        try {
            currentPlayer.start();
        } catch (IllegalStateException e) {
            Log.w(TAG, "MediaPlayer.start gagal.", e);
        }
    }

    private void pausePlayerOnly() {
        if (currentPlayer == null || !currentPrepared) {
            return;
        }
        try {
            if (currentPlayer.isPlaying()) {
                currentPlayer.pause();
            }
        } catch (IllegalStateException ignored) {
            // Player sedang berganti keadaan, abaikan.
        }
    }

    // ---------------------------------------------------------------
    // Audio focus dan wake lock
    // ---------------------------------------------------------------

    private void requestAudioFocus() {
        if (audioManager == null) {
            return;
        }
        if (audioFocusRequest == null) {
            audioFocusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(
                    new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build()
                )
                .setAcceptsDelayedFocusGain(true)
                .setOnAudioFocusChangeListener(focusChangeListener, new Handler(Looper.getMainLooper()))
                .build();
        }
        int result = audioManager.requestAudioFocus(audioFocusRequest);
        if (result == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
            focusPaused = false;
        } else if (result == AudioManager.AUDIOFOCUS_REQUEST_DELAYED) {
            // Fokus menyusul (misalnya sesudah panggilan): mulai
            // begitu AUDIOFOCUS_GAIN datang.
            focusPaused = true;
            resumeOnFocusGain = true;
        } else {
            focusPaused = true;
            resumeOnFocusGain = false;
        }
    }

    private void abandonAudioFocus() {
        if (audioManager != null && audioFocusRequest != null) {
            audioManager.abandonAudioFocusRequest(audioFocusRequest);
        }
        ducked = false;
        applyVolume();
    }

    private void applyVolume() {
        float volume = ducked ? DUCK_VOLUME : 1.0f;
        if (currentPlayer != null) {
            currentPlayer.setVolume(volume, volume);
        }
        if (nextPlayer != null) {
            nextPlayer.setVolume(volume, volume);
        }
    }

    private void restoreVolume() {
        if (ducked) {
            ducked = false;
            applyVolume();
        }
    }

    private void refreshWakeLock() {
        if (wakeLock == null) {
            return;
        }
        if (shouldPlay() && currentPlayer != null) {
            // Diperpanjang tiap ganti ayat dan tiap perubahan keadaan,
            // dengan batas waktu supaya tidak mengunci CPU selamanya
            // bila streaming macet.
            wakeLock.acquire(WAKE_LOCK_TIMEOUT_MS);
        } else {
            releaseWakeLock();
        }
    }

    private void releaseWakeLock() {
        if (wakeLock != null && wakeLock.isHeld()) {
            wakeLock.release();
        }
    }

    // ---------------------------------------------------------------
    // MediaSession dan notifikasi
    // ---------------------------------------------------------------

    private void createMediaSession() {
        mediaSession = new MediaSession(this, "QuranyMurotal");
        mediaSession.setCallback(
            new MediaSession.Callback() {
                @Override
                public void onPlay() {
                    resumePlayback();
                }

                @Override
                public void onPause() {
                    pausePlayback();
                }

                @Override
                public void onSkipToNext() {
                    goNext();
                }

                @Override
                public void onSkipToPrevious() {
                    goPrevious();
                }

                @Override
                public void onStop() {
                    stopAndSelf();
                }
            },
            new Handler(Looper.getMainLooper())
        );
        mediaSession.setActive(true);
    }

    private void updateMediaSession() {
        if (mediaSession == null) {
            return;
        }
        String title = displayTitle();
        MediaMetadata.Builder metadata = new MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE, title)
            .putString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE, title)
            .putString(MediaMetadata.METADATA_KEY_ARTIST, displayReciter())
            .putString(MediaMetadata.METADATA_KEY_ALBUM, displayChapterName())
            .putLong(MediaMetadata.METADATA_KEY_TRACK_NUMBER, currentIndex + 1L)
            .putLong(MediaMetadata.METADATA_KEY_NUM_TRACKS, urls.size());
        if (currentPlayer != null && currentPrepared) {
            try {
                metadata.putLong(MediaMetadata.METADATA_KEY_DURATION, currentPlayer.getDuration());
            } catch (IllegalStateException ignored) {
                // Durasi belum diketahui, tidak masalah.
            }
        }
        mediaSession.setMetadata(metadata.build());

        int state;
        long position = 0;
        if (currentPlayer == null) {
            state = PlaybackState.STATE_STOPPED;
        } else if (!currentPrepared) {
            state = PlaybackState.STATE_BUFFERING;
        } else {
            boolean playing = false;
            try {
                playing = currentPlayer.isPlaying();
                position = currentPlayer.getCurrentPosition();
            } catch (IllegalStateException ignored) {
                // Posisi dianggap 0.
            }
            state = playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED;
        }
        long actions =
            PlaybackState.ACTION_PLAY |
            PlaybackState.ACTION_PAUSE |
            PlaybackState.ACTION_PLAY_PAUSE |
            PlaybackState.ACTION_SKIP_TO_NEXT |
            PlaybackState.ACTION_SKIP_TO_PREVIOUS |
            PlaybackState.ACTION_STOP;
        mediaSession.setPlaybackState(
            new PlaybackState.Builder()
                .setActions(actions)
                .setState(state, position, state == PlaybackState.STATE_PLAYING ? 1.0f : 0.0f)
                .build()
        );
        if (!stopping) {
            mediaSession.setActive(true);
        }
    }

    private void createNotificationChannel() {
        if (notificationManager == null) {
            return;
        }
        NotificationChannel channel = new NotificationChannel(
            CHANNEL_ID,
            "Murotal",
            NotificationManager.IMPORTANCE_LOW
        );
        channel.setDescription("Kontrol murotal yang berjalan di latar belakang");
        channel.setShowBadge(false);
        channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        notificationManager.createNotificationChannel(channel);
    }

    private void ensureForeground() {
        try {
            Notification notification = buildNotification();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                // Android 10+ mewajibkan tipe disebut saat start;
                // Android 14+ menolak mediaPlayback tanpa tipe ini
                // dan tanpa izin FOREGROUND_SERVICE_MEDIA_PLAYBACK.
                startForeground(
                    NOTIFICATION_ID,
                    notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
                );
            } else {
                startForeground(NOTIFICATION_ID, notification);
            }
            foreground = true;
        } catch (RuntimeException e) {
            // Misalnya sistem menolak start dari latar belakang.
            // Jangan crash; pemutaran dicoba lanjut dan sistem yang
            // memutuskan umur service-nya.
            Log.w(TAG, "startForeground gagal.", e);
        }
    }

    private Notification buildNotification() {
        boolean playing = isEffectivelyPlaying();
        Notification.Builder builder = new Notification.Builder(this, CHANNEL_ID)
            .setSmallIcon(playing ? android.R.drawable.ic_media_play : android.R.drawable.ic_media_pause)
            .setContentTitle(displayTitle())
            .setContentText(displayReciter())
            .setSubText("Qurany")
            .setContentIntent(openAppPendingIntent())
            .setDeleteIntent(servicePendingIntent(ACTION_STOP, 5))
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setCategory(Notification.CATEGORY_TRANSPORT)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            // Saat jalan notifikasi tidak bisa digeser hilang; saat
            // jeda bisa, dan menggesernya menghentikan service
            // lewat delete intent.
            .setOngoing(playing);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            builder.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        }
        if (!urls.isEmpty()) {
            builder.addAction(
                new Notification.Action.Builder(
                    Icon.createWithResource(this, android.R.drawable.ic_media_previous),
                    "Sebelumnya",
                    servicePendingIntent(ACTION_PREVIOUS, 1)
                ).build()
            );
            builder.addAction(
                new Notification.Action.Builder(
                    Icon.createWithResource(this, playing ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play),
                    playing ? "Jeda" : "Putar",
                    servicePendingIntent(playing ? ACTION_PAUSE : ACTION_RESUME, 2)
                ).build()
            );
            builder.addAction(
                new Notification.Action.Builder(
                    Icon.createWithResource(this, android.R.drawable.ic_media_next),
                    "Berikutnya",
                    servicePendingIntent(ACTION_NEXT, 3)
                ).build()
            );
            builder.addAction(
                new Notification.Action.Builder(
                    Icon.createWithResource(this, android.R.drawable.ic_menu_close_clear_cancel),
                    "Berhenti",
                    servicePendingIntent(ACTION_STOP, 4)
                ).build()
            );
            Notification.MediaStyle style = new Notification.MediaStyle().setShowActionsInCompactView(0, 1, 2);
            if (mediaSession != null) {
                style.setMediaSession(mediaSession.getSessionToken());
            }
            builder.setStyle(style);
        }
        return builder.build();
    }

    private PendingIntent servicePendingIntent(String action, int requestCode) {
        Intent intent = new Intent(this, MurotalService.class);
        intent.setAction(action);
        // getForegroundService supaya aksi notifikasi tetap boleh
        // menghidupkan service walau aplikasi di latar belakang;
        // onStartCommand selalu memanggil startForeground lebih dulu.
        return PendingIntent.getForegroundService(
            this,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private PendingIntent openAppPendingIntent() {
        Intent intent = new Intent(this, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(
            this,
            0,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private String displayChapterName() {
        if (chapterName != null && !chapterName.isEmpty()) {
            return chapterName;
        }
        return chapter > 0 ? "Surah " + chapter : "Qurany";
    }

    private String displayReciter() {
        if (reciterName != null && !reciterName.isEmpty()) {
            return reciterName;
        }
        return "Murotal";
    }

    private String displayTitle() {
        if (urls.isEmpty()) {
            return "Qurany";
        }
        return displayChapterName() + " ayat " + (currentIndex + 1);
    }

    // ---------------------------------------------------------------
    // Keadaan ke JS
    // ---------------------------------------------------------------

    private void updateAll() {
        refreshWakeLock();
        updateMediaSession();
        if (!stopping && notificationManager != null) {
            // Izin notifikasi ditolak di Android 13+: notify ini
            // diam-diam tidak tampil, pemutaran tidak terpengaruh.
            notificationManager.notify(NOTIFICATION_ID, buildNotification());
        }
        emitState(true);
    }

    private void emitState(boolean active) {
        StateListener listener = stateListener;
        if (listener != null && !urls.isEmpty()) {
            listener.onState(isEffectivelyPlaying(), currentIndex + 1, chapter, active);
        }
    }
}
