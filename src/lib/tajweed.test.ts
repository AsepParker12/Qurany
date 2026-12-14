import { describe, expect, it } from "vitest";
import {
  buildLegend,
  parseTajweed,
  tajweedPlainText,
} from "./tajweed";

// Semua contoh di file ini data sintetis untuk menguji parser. Hurufnya
// potongan acak berharakat, bukan ayat, dan tidak boleh dipakai sebagai
// teks Al-Qur'an. Teks asli hanya datang dari Content Sync Quran
// Foundation ke SQLite perangkat.

describe("parseTajweed", () => {
  it("mempertahankan teks persis, termasuk harakat dan tatweel", () => {
    const raw =
      "بَ<tajweed class=ghunnah>نَّ</tajweed>ـٰا <tajweed class=qalaqah>قْ</tajweed>";
    const segments = parseTajweed(raw);
    expect(tajweedPlainText(segments)).toBe("بَنَّـٰا قْ");
    expect(segments).toEqual([
      { text: "بَ", rule: null },
      { text: "نَّ", rule: "ghunnah" },
      { text: "ـٰا ", rule: null },
      { text: "قْ", rule: "qalaqah" },
    ]);
  });

  it("tag berdempetan tidak menyisipkan atau membuang karakter", () => {
    const raw =
      "<tajweed class=ham_wasl>ٱ</tajweed><tajweed class=laam_shamsiyah>ل</tajweed>رَّ";
    const segments = parseTajweed(raw);
    expect(tajweedPlainText(segments)).toBe("ٱلرَّ");
    expect(segments.map((segment) => segment.rule)).toEqual([
      "ham_wasl",
      "laam_shamsiyah",
      null,
    ]);
  });

  it("penanda akhir ayat terbaca sebagai class end", () => {
    const segments = parseTajweed("<span class=end>١</span>");
    expect(segments).toEqual([{ text: "١", rule: "end" }]);
  });

  it("teks tanpa tag keluar utuh sebagai satu segmen biasa", () => {
    expect(parseTajweed("بِسْمِ")).toEqual([{ text: "بِسْمِ", rule: null }]);
  });

  it("class yang belum dikenal tetap dipertahankan, tidak dibuang", () => {
    const segments = parseTajweed("<tajweed class=hukum_baru>ب</tajweed>ا");
    expect(segments).toEqual([
      { text: "ب", rule: "hukum_baru" },
      { text: "ا", rule: null },
    ]);
  });

  it("tag tidak tertutup tidak membuang sisa teks", () => {
    const segments = parseTajweed("بَ<tajweed class=ikhafa>نْسَ");
    expect(tajweedPlainText(segments)).toBe("\u0628\u064e\u0646\u0652\u0633\u064e");
    expect(segments[1]).toEqual({ text: "نْسَ", rule: "ikhafa" });
  });

  it("entitas HTML diurai tanpa mengubah huruf Arabnya", () => {
    const segments = parseTajweed("ب &amp; ا");
    expect(tajweedPlainText(segments)).toBe("ب & ا");
  });
});

describe("buildLegend", () => {
  it("hanya memuat hukum yang muncul di data, urut kemunculan pertama", () => {
    const legend = buildLegend([
      { text_tajweed: "<tajweed class=ghunnah>نَّ</tajweed>" },
      { text_tajweed: "بَ<tajweed class=qalaqah>قْ</tajweed>" },
      { text_tajweed: "<tajweed class=ghunnah>مَّ</tajweed>" },
      { text_tajweed: "<span class=end>٢</span>" },
      { text_tajweed: null },
    ]);
    expect(legend.map((entry) => entry.rule)).toEqual(["ghunnah", "qalaqah"]);
    expect(legend[0].name).toBe("Ghunnah");
  });

  it("class asing masuk legenda dengan nama apa adanya", () => {
    const legend = buildLegend([
      { text_tajweed: "<tajweed class=hukum_baru>ب</tajweed>" },
    ]);
    expect(legend).toHaveLength(1);
    expect(legend[0].name).toBe("hukum_baru");
  });

  it("data kosong menghasilkan legenda kosong, bukan karangan", () => {
    expect(buildLegend([])).toEqual([]);
    expect(buildLegend([{ text_tajweed: "بِسْمِ" }])).toEqual([]);
  });
});
