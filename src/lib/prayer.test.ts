import { describe, expect, it } from "vitest";
import {
  cleanRegionName,
  countdownLabel,
  nextPrayer,
  parsePrayerDay,
  parsePrayerMonth,
  prayerInstant,
  timezoneLabel,
} from "./prayer";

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
    meta: { latitude: 3.6, longitude: 98.48, timezone: "Asia/Jakarta" },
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
    const next = nextPrayer(day, new Date("2026-12-14T22:30:00.000Z")); // 05.30 WIB
    expect(next?.label).toBe("Zuhur");
    expect(next?.time).toBe("12:21");
  });

  it("lewat Isya berarti Subuh besok", () => {
    const now = new Date("2026-12-15T13:00:00.000Z"); // 20.00 WIB
    const next = nextPrayer(day, now);
    expect(next?.label).toBe("Subuh");
    expect(next?.tomorrow).toBe(true);
    expect(countdownLabel(next!, now)).toBe("9 jam lagi");
  });

  it("hitung mundur menit dan jam", () => {
    const now = new Date("2026-12-15T07:25:00.000Z"); // 14.25 WIB
    const next = nextPrayer(day, now);
    expect(next?.label).toBe("Asar");
    expect(countdownLabel(next!, now)).toBe("1 jam 20 menit lagi");
  });
});


describe("timezoneLabel", () => {
  const date = new Date(2026, 11, 15, 12, 0);

  it("Indonesia jadi WIB, WITA, WIT", () => {
    expect(timezoneLabel("Asia/Jakarta", date)).toBe("WIB");
    expect(timezoneLabel("Asia/Pontianak", date)).toBe("WIB");
    expect(timezoneLabel("Asia/Makassar", date)).toBe("WITA");
    expect(timezoneLabel("Asia/Jayapura", date)).toBe("WIT");
  });

  it("daerah lain jadi UTC+ sekian, Mekkah UTC+3", () => {
    expect(timezoneLabel("Asia/Riyadh", date)).toBe("UTC+3");
    expect(timezoneLabel("Asia/Kolkata", date)).toBe("UTC+5:30");
  });

  it("zona kosong atau tidak dikenal tidak tampil", () => {
    expect(timezoneLabel(null, date)).toBeNull();
    expect(timezoneLabel("Bukan/Zona", date)).toBeNull();
  });
});


describe("wilayah luar negeri", () => {
  const mecca = {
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
      meta: { latitude: 21.42, longitude: 39.82, timezone: "Asia/Riyadh" },
    },
  };

  it("jam Mekkah dibaca UTC+3, bukan jam HP", () => {
    const day = parsePrayerDay(mecca, "Mekkah", "Arab Saudi", new Date(2026, 11, 15));
    expect(day.timezone).toBe("Asia/Riyadh");
    expect(day.latitude).toBe(21.42);
    // Subuh 05.00 UTC+3 sama dengan 02.00 UTC.
    expect(prayerInstant("2026-12-15", "05:00", day.timezone).toISOString()).toBe(
      "2026-12-15T02:00:00.000Z",
    );
    const next = nextPrayer(day, new Date("2026-12-15T01:00:00.000Z"));
    expect(next?.label).toBe("Subuh");
    expect(next?.at.toISOString()).toBe("2026-12-15T02:00:00.000Z");
  });
});

describe("parsePrayerMonth", () => {
  it("jadwal bulanan urut tanggal dengan Hijriah dan Imsak", () => {
    const item = (day: string) => ({
      timings: {
        Imsak: "04:47",
        Fajr: "04:57",
        Sunrise: "06:20",
        Dhuhr: "12:25",
        Asr: "15:48",
        Maghrib: "18:23",
        Isha: "19:37",
      },
      date: { hijri: { day, month: { en: "Jumada al-Akhirah" }, year: "1448" } },
      meta: { latitude: 3.6, longitude: 98.48, timezone: "Asia/Jakarta" },
    });
    const days = parsePrayerMonth(
      { data: [item("21"), item("22")] },
      "Binjai",
      "Indonesia",
      2026,
      12,
    );
    expect(days.map((day) => day.dateKey)).toEqual(["2026-12-01", "2026-12-02"]);
    expect(days[0].hijriLabel).toBe("21 Jumada al-Akhirah 1448 H");
    expect(days[0].times[0]).toEqual({ key: "Imsak", label: "Imsak", time: "04:47" });
  });
});

describe("cleanRegionName", () => {
  it("Kecamatan dibuang, cukup Binjai Barat dan Medan Barat", () => {
    expect(cleanRegionName("Kecamatan Binjai Barat")).toBe("Binjai Barat");
    expect(cleanRegionName("Kecamatan Medan Barat")).toBe("Medan Barat");
    expect(cleanRegionName("Kota Binjai")).toBe("Binjai");
    expect(cleanRegionName("Binjai")).toBe("Binjai");
  });
});
