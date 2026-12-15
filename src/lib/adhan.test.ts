import { describe, expect, it } from "vitest";
import { buildAdhanAlarms } from "./adhan";
import { parsePrayerDay } from "./prayer";

const payload = {
  code: 200,
  data: {
    timings: {
      Fajr: "05:00",
      Sunrise: "06:24",
      Dhuhr: "12:21",
      Asr: "15:45",
      Maghrib: "18:19",
      Isha: "19:33",
    },
    date: { hijri: { day: "6", month: { en: "Rajab" }, year: "1448" } },
  },
};

describe("buildAdhanAlarms", () => {
  it("bawaan notifikasi dan getar nyala, suara mengikuti pengaturan", () => {
    const day = parsePrayerDay(payload, "Binjai", "Indonesia", new Date(2026, 11, 16));
    const alarms = buildAdhanAlarms(
      [day],
      {
        Fajr: { sound: true, notify: true, vibrate: true },
        Maghrib: { sound: true, notify: false, vibrate: false },
      },
      new Date(2026, 11, 15, 20, 0),
    );
    // Lima salat wajib, Terbit tidak ikut.
    expect(alarms.map((alarm) => alarm.label)).toEqual([
      "Subuh",
      "Zuhur",
      "Asar",
      "Magrib",
      "Isya",
    ]);
    expect(alarms.map((alarm) => alarm.sound)).toEqual([
      true,
      false,
      false,
      true,
      false,
    ]);
    expect(alarms.map((alarm) => alarm.notify)).toEqual([
      true,
      true,
      true,
      false,
      true,
    ]);
    expect(alarms.map((alarm) => alarm.vibrate)).toEqual([
      true,
      true,
      true,
      false,
      true,
    ]);
    expect(alarms[0].fajr).toBe(true);
    expect(alarms[0].timeLabel).toBe("05.00");
  });

  it("waktu yang sudah lewat tidak dijadwalkan", () => {
    const day = parsePrayerDay(payload, "Binjai", "Indonesia", new Date(2026, 11, 15));
    const alarms = buildAdhanAlarms([day], {}, new Date(2026, 11, 15, 13, 0));
    expect(alarms.map((alarm) => alarm.label)).toEqual(["Asar", "Magrib", "Isya"]);
  });

  it("id stabil untuk tanggal dan waktu yang sama", () => {
    const day = parsePrayerDay(payload, "Binjai", "Indonesia", new Date(2026, 11, 16));
    const first = buildAdhanAlarms([day], {}, new Date(2026, 11, 15));
    const second = buildAdhanAlarms([day], { Fajr: { sound: true, notify: true, vibrate: true } }, new Date(2026, 11, 15));
    expect(second.map((alarm) => alarm.id)).toEqual(first.map((alarm) => alarm.id));
  });
});


describe("alarm wilayah luar negeri", () => {
  it("alarm Mekkah bunyi ikut UTC+3, bukan jam HP", () => {
    const day = parsePrayerDay(
      {
        code: 200,
        data: {
          timings: {
            Fajr: "05:00",
            Sunrise: "06:24",
            Dhuhr: "12:21",
            Asr: "15:45",
            Maghrib: "18:19",
            Isha: "19:33",
          },
          meta: { latitude: 21.42, longitude: 39.82, timezone: "Asia/Riyadh" },
        },
      },
      "Mekkah",
      "Arab Saudi",
      new Date(2026, 11, 15),
    );
    const alarms = buildAdhanAlarms(
      [day],
      {},
      new Date("2026-12-15T00:00:00.000Z"),
    );
    expect(new Date(alarms[0].triggerAtMillis).toISOString()).toBe(
      "2026-12-15T02:00:00.000Z",
    );
    expect(alarms[0].timeLabel).toBe("05.00");
  });
});
