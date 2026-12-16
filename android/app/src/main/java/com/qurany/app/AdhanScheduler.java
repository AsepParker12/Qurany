package com.qurany.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Penjadwalan alarm azan tepat waktu.
 *
 * Daftar alarm (beberapa hari ke depan) disimpan di
 * SharedPreferences supaya bisa dijadwalkan ulang sesudah HP
 * restart, zona waktu berubah, atau aplikasi diperbarui, tanpa
 * menunggu aplikasi dibuka. Alarm yang sudah lewat dibuang.
 */
public final class AdhanScheduler {

    private static final String PREFS = "adhan_alarms";
    private static final String KEY_ALARMS = "alarms_json";

    private AdhanScheduler() {}

    public static final class Alarm {
        public final int id;
        public final String label;
        public final String timeLabel;
        public final long triggerAtMillis;
        public final boolean fajr;
        public final boolean sound;
        public final boolean notify;
        public final boolean vibrate;

        public Alarm(int id, String label, String timeLabel, long triggerAtMillis, boolean fajr, boolean sound, boolean notify, boolean vibrate) {
            this.id = id;
            this.label = label;
            this.timeLabel = timeLabel;
            this.triggerAtMillis = triggerAtMillis;
            this.fajr = fajr;
            this.sound = sound;
            this.notify = notify;
            this.vibrate = vibrate;
        }
    }

    public static boolean canScheduleExact(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            return true;
        }
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        return manager != null && manager.canScheduleExactAlarms();
    }

    /** Simpan daftar baru, batalkan yang lama, jadwalkan semuanya. */
    public static int scheduleAll(Context context, JSONArray alarms) {
        cancelStored(context);
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY_ALARMS, alarms.toString()).apply();
        return scheduleFromJson(context, alarms);
    }

    public static void cancelAll(Context context) {
        cancelStored(context);
        context
            .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .remove(KEY_ALARMS)
            .apply();
    }

    /** Jadwalkan ulang dari simpanan, untuk restart dan ganti zona waktu. */
    public static int rescheduleStored(Context context) {
        JSONArray alarms = storedAlarms(context);
        if (alarms == null) {
            return 0;
        }
        return scheduleFromJson(context, alarms);
    }

    public static int storedCount(Context context) {
        JSONArray alarms = storedAlarms(context);
        if (alarms == null) {
            return 0;
        }
        long now = System.currentTimeMillis();
        int count = 0;
        for (int i = 0; i < alarms.length(); i++) {
            JSONObject item = alarms.optJSONObject(i);
            if (item != null && item.optLong("triggerAtMillis", 0) > now) {
                count++;
            }
        }
        return count;
    }

    public static long nextTriggerMillis(Context context) {
        JSONArray alarms = storedAlarms(context);
        if (alarms == null) {
            return 0;
        }
        long now = System.currentTimeMillis();
        long next = 0;
        for (int i = 0; i < alarms.length(); i++) {
            JSONObject item = alarms.optJSONObject(i);
            if (item == null) {
                continue;
            }
            long trigger = item.optLong("triggerAtMillis", 0);
            if (trigger > now && (next == 0 || trigger < next)) {
                next = trigger;
            }
        }
        return next;
    }

    private static JSONArray storedAlarms(Context context) {
        String raw = context
            .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getString(KEY_ALARMS, null);
        if (raw == null) {
            return null;
        }
        try {
            return new JSONArray(raw);
        } catch (JSONException e) {
            return null;
        }
    }

    private static void cancelStored(Context context) {
        JSONArray alarms = storedAlarms(context);
        if (alarms == null) {
            return;
        }
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (manager == null) {
            return;
        }
        for (int i = 0; i < alarms.length(); i++) {
            JSONObject item = alarms.optJSONObject(i);
            if (item == null) {
                continue;
            }
            // FLAG_NO_CREATE mengembalikan null bila PendingIntent
            // sudah tidak ada di sistem, misalnya sesudah aplikasi
            // diperbarui, HP restart, atau aplikasi dihentikan paksa
            // MIUI. manager.cancel(null) melempar NullPointerException
            // yang tidak tertangkap dan membunuh proses tiap aplikasi
            // dibuka, karena simpanan alarm belum sempat ditimpa.
            PendingIntent existing = pendingIntent(
                context,
                parse(item),
                PendingIntent.FLAG_NO_CREATE
            );
            if (existing != null) {
                manager.cancel(existing);
            }
        }
    }

    private static int scheduleFromJson(Context context, JSONArray alarms) {
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (manager == null) {
            return 0;
        }
        long now = System.currentTimeMillis();
        int scheduled = 0;
        for (int i = 0; i < alarms.length(); i++) {
            JSONObject item = alarms.optJSONObject(i);
            if (item == null) {
                continue;
            }
            Alarm alarm = parse(item);
            if (alarm.triggerAtMillis <= now) {
                continue;
            }
            PendingIntent operation = pendingIntent(
                context,
                alarm,
                PendingIntent.FLAG_UPDATE_CURRENT
            );
            Intent showIntent = new Intent(context, MainActivity.class);
            PendingIntent show = PendingIntent.getActivity(
                context,
                alarm.id,
                showIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            try {
                // setAlarmClock: tepat waktu, tembus mode hemat daya,
                // dan memang untuk alarm yang ditunggu pengguna.
                manager.setAlarmClock(
                    new AlarmManager.AlarmClockInfo(alarm.triggerAtMillis, show),
                    operation
                );
                scheduled++;
            } catch (SecurityException e) {
                // Izin alarm tepat waktu dicabut: alarm ini tidak
                // terpasang. Status di aplikasi menunjukkan izinnya,
                // pengguna diarahkan menyalakannya lagi.
            }
        }
        return scheduled;
    }

    private static Alarm parse(JSONObject item) {
        return new Alarm(
            item.optInt("id", 0),
            item.optString("label", "Salat"),
            item.optString("timeLabel", ""),
            item.optLong("triggerAtMillis", 0),
            item.optBoolean("fajr", false),
            item.optBoolean("sound", false),
            // Alarm simpanan lama belum punya dua kolom ini:
            // notifikasi dan getar dianggap nyala seperti dulu.
            item.optBoolean("notify", true),
            item.optBoolean("vibrate", true)
        );
    }

    private static PendingIntent pendingIntent(Context context, Alarm alarm, int flags) {
        Intent intent = new Intent(context, AdhanReceiver.class);
        intent.setAction(AdhanReceiver.ACTION_FIRE);
        intent.putExtra(AdhanReceiver.EXTRA_ID, alarm.id);
        intent.putExtra(AdhanReceiver.EXTRA_LABEL, alarm.label);
        intent.putExtra(AdhanReceiver.EXTRA_TIME_LABEL, alarm.timeLabel);
        intent.putExtra(AdhanReceiver.EXTRA_FAJR, alarm.fajr);
        intent.putExtra(AdhanReceiver.EXTRA_SOUND, alarm.sound);
        intent.putExtra(AdhanReceiver.EXTRA_NOTIFY, alarm.notify);
        intent.putExtra(AdhanReceiver.EXTRA_VIBRATE, alarm.vibrate);
        // Data unik per id supaya PendingIntent tiap alarm beda.
        intent.setData(android.net.Uri.parse("adhan://alarm/" + alarm.id));
        return PendingIntent.getBroadcast(
            context,
            alarm.id,
            intent,
            flags | PendingIntent.FLAG_IMMUTABLE
        );
    }
}
