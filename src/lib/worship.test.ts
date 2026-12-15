import { describe, expect, it } from "vitest";
import {
  archiveTasbih,
  DEFAULT_WORSHIP,
  TASBIH_PRESETS,
  khatamProgress,
  parseWorship,
  resetTasbih,
  tapTasbih,
  tasbihReached,
  undoTasbih,
} from "./worship";

// Jumlah ayat per surah urut 1..114, total 6.236.
const VERSES = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128,
  111, 110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73,
  54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49,
  62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28,
  28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20,
  15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
];

describe("tasbih", () => {
  it("ketukan menaikkan hitungan dan hitungan hari ini", () => {
    const now = new Date(2026, 11, 15, 16, 0);
    let state = DEFAULT_WORSHIP.tasbih;
    state = tapTasbih(state, now);
    state = tapTasbih(state, now);
    expect(state.count).toBe(2);
    expect(state.todayCount).toBe(2);
    expect(state.todayDate).toBe("2026-12-15");
  });

  it("hitungan hari ini mulai lagi saat tanggal berganti", () => {
    const state = {
      label: "",
      count: 40,
      target: 33,
      todayCount: 40,
      todayDate: "2026-12-14",
    };
    const next = tapTasbih(state, new Date(2026, 11, 15, 5, 0));
    expect(next.count).toBe(41);
    expect(next.todayCount).toBe(1);
  });

  it("target tercapai, bebas tidak pernah tercapai, ulang dan mundur", () => {
    const now = new Date(2026, 11, 15, 16, 0);
    let state = { ...DEFAULT_WORSHIP.tasbih, target: 3 };
    state = tapTasbih(tapTasbih(state, now), now);
    expect(tasbihReached(state)).toBe(false);
    state = tapTasbih(state, now);
    expect(tasbihReached(state)).toBe(true);
    expect(tasbihReached({ ...state, target: 0 })).toBe(false);
    expect(resetTasbih(state).count).toBe(0);
    expect(undoTasbih(state, now).count).toBe(2);
    expect(undoTasbih({ ...state, count: 0 }, now).count).toBe(0);
  });

  it("preset persis enam dari video acuan, sesi masuk riwayat", () => {
    expect(TASBIH_PRESETS).toEqual([
      "Subhanallah",
      "Alhamdulillah",
      "Allahu Akbar",
      "Astaghfirullah",
      "La ilaha illallah",
      "Shalawat Nabi",
    ]);
    const state = {
      ...DEFAULT_WORSHIP,
      tasbih: { ...DEFAULT_WORSHIP.tasbih, label: "Astaghfirullah", count: 10 },
    };
    const archived = archiveTasbih(state, new Date(2026, 11, 15));
    expect(archived.tasbihHistory).toEqual([
      { label: "Astaghfirullah", count: 10, date: "2026-12-15" },
    ]);
    expect(archiveTasbih(DEFAULT_WORSHIP, new Date()).tasbihHistory).toEqual([]);
  });

  it("simpanan rusak kembali ke bawaan, label pengguna dipertahankan", () => {
    expect(parseWorship("bukan json")).toEqual(DEFAULT_WORSHIP);
    const parsed = parseWorship(
      JSON.stringify({
        tasbih: { label: "dzikir saya", count: 12, target: 99 },
        khatam: { targetDays: 30, startDate: "2026-12-15" },
      }),
    );
    expect(parsed.tasbih.label).toBe("dzikir saya");
    expect(parsed.tasbih.count).toBe(12);
    expect(parsed.khatam.targetDays).toBe(30);
  });
});

describe("khatam", () => {
  it("total ayat daftar surah 6.236", () => {
    expect(VERSES).toHaveLength(114);
    expect(VERSES.reduce((a, b) => a + b, 0)).toBe(6236);
  });

  it("belum ada tanda terakhir dibaca, progres nol", () => {
    const progress = khatamProgress(
      VERSES,
      null,
      { targetDays: 30, startDate: "2026-12-15" },
      new Date(2026, 11, 15, 16, 0),
    );
    expect(progress.readVerses).toBe(0);
    expect(progress.remainingVerses).toBe(6236);
    expect(progress.percent).toBe(0);
    expect(progress.remainingDays).toBe(30);
    expect(progress.versesPerDay).toBe(Math.ceil(6236 / 30));
    expect(progress.finishDate).toBe("2027-01-13");
  });

  it("progres dari tanda terakhir dibaca Al-Baqarah ayat 255", () => {
    const progress = khatamProgress(
      VERSES,
      { chapter_id: 2, verse_number: 255 },
      { targetDays: 30, startDate: "2026-12-15" },
      new Date(2026, 11, 20, 16, 0),
    );
    expect(progress.readVerses).toBe(7 + 255);
    expect(progress.remainingVerses).toBe(6236 - 262);
    expect(progress.percent).toBe(4.2);
    expect(progress.remainingDays).toBe(25);
    expect(progress.versesPerDay).toBe(Math.ceil(5974 / 25));
    expect(progress.overdue).toBe(false);
  });

  it("lewat target dan selesai khatam", () => {
    const overdue = khatamProgress(
      VERSES,
      { chapter_id: 2, verse_number: 255 },
      { targetDays: 30, startDate: "2026-11-01" },
      new Date(2026, 11, 15, 16, 0),
    );
    expect(overdue.overdue).toBe(true);
    expect(overdue.remainingDays).toBe(0);
    expect(overdue.versesPerDay).toBe(5974);

    const done = khatamProgress(
      VERSES,
      { chapter_id: 114, verse_number: 6 },
      { targetDays: 30, startDate: "2026-12-15" },
      new Date(2026, 11, 20, 16, 0),
    );
    expect(done.readVerses).toBe(6236);
    expect(done.percent).toBe(100);
    expect(done.versesPerDay).toBe(0);
    expect(done.overdue).toBe(false);
  });

  it("target belum dipilih tidak mengarang ayat per hari", () => {
    const progress = khatamProgress(
      VERSES,
      { chapter_id: 1, verse_number: 7 },
      { targetDays: 0, startDate: "" },
      new Date(2026, 11, 15, 16, 0),
    );
    expect(progress.readVerses).toBe(7);
    expect(progress.versesPerDay).toBeNull();
    expect(progress.remainingDays).toBeNull();
  });
});
