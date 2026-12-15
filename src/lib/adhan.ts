// Alarm azan: pengaturan per waktu salat suara adzan, notifikasi
// salat, dan getar, seperti video acuan Yaff. Bawaan notifikasi
// dan getar nyala, suara mati.
// Jadwal dipasang 7 hari ke depan, jadi aplikasi perlu dibuka
// berkala supaya jadwal berikutnya ikut terpasang.

import { Capacitor, registerPlugin } from "@capacitor/core";
import { prayerInstant, type PrayerDay } from "./prayer";
import { prayerAlertFor, type PrayerAlert } from "./settings";

export const ADHAN_DAYS_AHEAD = 7;

export interface AdhanAlarm {
  id: number;
  label: string;
  timeLabel: string;
  triggerAtMillis: number;
  fajr: boolean;
  sound: boolean;
  notify: boolean;
  vibrate: boolean;
}

export interface AdhanStatus {
  exactAlarmGranted: boolean;
  notificationsGranted: boolean;
  scheduledCount: number;
  nextTriggerMillis: number;
  playing: boolean;
  playingLabel: string;
}

const OBLIGATORY_KEYS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

// Id stabil per tanggal dan waktu salat, supaya penjadwalan ulang
// mengganti alarm yang sama, bukan menumpuk.
function alarmId(dateKey: string, key: string): number {
  const text = `${dateKey}-${key}`;
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash % 100000) + 1000;
}

export function buildAdhanAlarms(
  days: PrayerDay[],
  alerts: Record<string, PrayerAlert>,
  now: Date = new Date(),
): AdhanAlarm[] {
  const alarms: AdhanAlarm[] = [];
  for (const day of days) {
    for (const time of day.times) {
      if (!OBLIGATORY_KEYS.includes(time.key)) continue;
      // Jam daerah wilayah, bukan jam HP, supaya alarm wilayah
      // luar negeri bunyi pada saat yang benar.
      const at = prayerInstant(day.dateKey, time.time, day.timezone);
      if (at.getTime() <= now.getTime()) continue;
      alarms.push({
        id: alarmId(day.dateKey, time.key),
        label: time.label,
        timeLabel: time.time.replace(":", "."),
        triggerAtMillis: at.getTime(),
        fajr: time.key === "Fajr",
        ...prayerAlertFor(alerts, time.key),
      });
    }
  }
  return alarms.sort((a, b) => a.triggerAtMillis - b.triggerAtMillis);
}

interface AdhanPlugin {
  schedule(options: { alarms: AdhanAlarm[] }): Promise<{
    scheduled: number;
    exactAlarmGranted: boolean;
    notificationsGranted: boolean;
  }>;
  cancelAll(): Promise<void>;
  getStatus(): Promise<AdhanStatus>;
  requestNotifications(): Promise<{ notificationsGranted: boolean }>;
  openExactAlarmSettings(): Promise<void>;
  test(options: { fajr: boolean; label: string }): Promise<void>;
  stop(): Promise<{ wasPlaying: boolean }>;
}

const nativePlugin = registerPlugin<AdhanPlugin>("Adhan");

const WEB_MESSAGE = "Alarm azan hanya tersedia di aplikasi Android Alqurany.";

function ensureNative(): void {
  if (!Capacitor.isNativePlatform()) {
    throw new Error(WEB_MESSAGE);
  }
}

export const adhanNative = {
  isAvailable(): boolean {
    return Capacitor.isNativePlatform();
  },

  async schedule(alarms: AdhanAlarm[]) {
    ensureNative();
    return nativePlugin.schedule({ alarms });
  },

  async cancelAll(): Promise<void> {
    ensureNative();
    await nativePlugin.cancelAll();
  },

  async getStatus(): Promise<AdhanStatus> {
    ensureNative();
    return nativePlugin.getStatus();
  },

  async requestNotifications(): Promise<boolean> {
    ensureNative();
    const result = await nativePlugin.requestNotifications();
    return result.notificationsGranted;
  },

  async openExactAlarmSettings(): Promise<void> {
    ensureNative();
    await nativePlugin.openExactAlarmSettings();
  },

  async test(fajr: boolean): Promise<void> {
    ensureNative();
    await nativePlugin.test({ fajr, label: fajr ? "Subuh" : "Zuhur" });
  },

  async stop(): Promise<boolean> {
    ensureNative();
    const result = await nativePlugin.stop();
    return result.wasPlaying;
  },
};
