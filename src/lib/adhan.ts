// Alarm azan: notifikasi waktu salat selalu dijadwalkan bila
// wilayah dipilih, bunyi azan mengikuti saklar per waktu salat.
// Jadwal dipasang 7 hari ke depan, jadi aplikasi perlu dibuka
// berkala supaya jadwal berikutnya ikut terpasang.

import { Capacitor, registerPlugin } from "@capacitor/core";
import type { PrayerDay } from "./prayer";

export const ADHAN_DAYS_AHEAD = 7;

export interface AdhanAlarm {
  id: number;
  label: string;
  timeLabel: string;
  triggerAtMillis: number;
  fajr: boolean;
  sound: boolean;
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
  soundByKey: Record<string, boolean>,
  now: Date = new Date(),
): AdhanAlarm[] {
  const alarms: AdhanAlarm[] = [];
  for (const day of days) {
    const [year, month, date] = day.dateKey.split("-").map(Number);
    for (const time of day.times) {
      if (!OBLIGATORY_KEYS.includes(time.key)) continue;
      const [hour, minute] = time.time.split(":").map(Number);
      const at = new Date(year, month - 1, date, hour, minute, 0, 0);
      if (at.getTime() <= now.getTime()) continue;
      alarms.push({
        id: alarmId(day.dateKey, time.key),
        label: time.label,
        timeLabel: time.time.replace(":", "."),
        triggerAtMillis: at.getTime(),
        fajr: time.key === "Fajr",
        sound: soundByKey[time.key] === true,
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
  openAppSettings(): Promise<void>;
  openAutostartSettings(): Promise<void>;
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

  async openAppSettings(): Promise<void> {
    ensureNative();
    await nativePlugin.openAppSettings();
  },

  async openAutostartSettings(): Promise<void> {
    ensureNative();
    await nativePlugin.openAutostartSettings();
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
