import { describe, expect, it } from "vitest";
import { countdownLabel, nextPrayer, parsePrayerDay } from "./prayer";

const payload = {
  code: 200,
  data: {
    timings: {
      Imsak: "04:50",
      Fajr: "05:00",
      Sunrise: "06:24",
      Dhuhr: "12:21",
      Asr: "15:45",
      Maghrib: "18:19",
      Isha: "19:33",
    },
    date: { hijri: { day: "6", month: { en: "Rajab" }, year: "1448" } },
    meta: { latitude: 3.6, longitude: 98.48 },
  },
};

describe("parsePrayerDay", () => {
  it("mengurutkan jadwal dan membaca Hijriah", () => {
    const day = parsePrayerDay(payload, "Binjai", "Indonesia", new Date(2026, 11, 15));
    expect(day.times.map((time) => time.label)).toEqual([
      "Imsak",
      "Subuh",
      "Terbit",
      "Zuhur",
      "Asar",
      "Magrib",
      "Isya",
    ]);
    expect(day.hijriLabel).toBe("6 Rajab 1448 H");
    expect(day.latitude).toBe(3.6);
    expect(day.longitude).toBe(98.48);
  });

  it("menolak payload tanpa jadwal", () => {
    expect(() =>
      parsePrayerDay({}, "Binjai", "Indonesia", new Date(2026, 11, 15)),
    ).toThrow();
  });
});

describe("nextPrayer", () => {
  const day = parsePrayerDay(payload, "Binjai", "Indonesia", new Date(2026, 11, 15));

  it("memilih salat wajib berikutnya, bukan Terbit", () => {
    const next = nextPrayer(day, new Date(2026, 11, 15, 5, 30));
    expect(next?.label).toBe("Zuhur");
    expect(next?.time).toBe("12:21");
  });

  it("lewat Isya berarti Subuh besok", () => {
    const now = new Date(2026, 11, 15, 20, 0);
    const next = nextPrayer(day, now);
    expect(next?.label).toBe("Subuh");
    expect(next?.tomorrow).toBe(true);
    expect(countdownLabel(next!, now)).toBe("9 jam lagi");
  });

  it("hitung mundur menit dan jam", () => {
    const now = new Date(2026, 11, 15, 14, 25);
    const next = nextPrayer(day, now);
    expect(next?.label).toBe("Asar");
    expect(countdownLabel(next!, now)).toBe("1 jam 20 menit lagi");
  });
});
