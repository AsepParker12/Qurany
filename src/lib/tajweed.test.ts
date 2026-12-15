import { describe, expect, it } from "vitest";
import quranBundleJson from "../../public/data/quran-bundle.json";
import tajweedBundleJson from "../../public/data/tajweed-bundle.json";
import {
  applyTajweedSpans,
  buildLegend,
  type TajweedBundle,
} from "./tajweed";

// Data tajwid hasil scripts/build-tajweed.mjs: anotasi cpfair/quran-tajweed
// (CC BY 4.0) dipetakan dan diverifikasi ke teks Kemenag bundel. Tes ini
// membuktikan span-nya sah terhadap teks bundel yang benar-benar dikirim
// dan render segmen tidak mengubah teks ayat.

const tajweed = tajweedBundleJson as unknown as TajweedBundle & {
  meta: { totalSpans: number; verifiedSpans: number; droppedSpans: number };
};
const quran = quranBundleJson as unknown as {
  chapters: { n: number; verses: [string, string, string][] }[];
};
const verseText = new Map<string, string>();
for (const chapter of quran.chapters) {
  chapter.verses.forEach((verse, index) => {
    verseText.set(`${chapter.n}:${index + 1}`, verse[0]);
  });
}

describe("bundel tajwid cpfair terverifikasi", () => {
  it("cakupan verifikasi di atas 99 persen dan semua hukum utama ada", () => {
    expect(tajweed.meta.totalSpans).toBe(60057);
    expect(tajweed.meta.verifiedSpans).toBeGreaterThan(59400);
    expect(tajweed.meta.verifiedSpans + tajweed.meta.droppedSpans).toBe(
      tajweed.meta.totalSpans,
    );
    for (const rule of [
      "ghunnah",
      "ikhfa",
      "idghaam_ghunnah",
      "iqlab",
      "qalqalah",
      "madd_2",
      "madd_muttasil",
      "madd_munfasil",
      "madd_6",
      "hamzat_wasl",
      "lam_shamsiyyah",
    ]) {
      expect(tajweed.rules).toContain(rule);
    }
  });

  it("semua span berada di dalam teks ayat bundel", () => {
    let count = 0;
    for (const [key, spans] of Object.entries(tajweed.verses)) {
      const text = verseText.get(key);
      expect(text, `ayat ${key} ada di bundel`).toBeDefined();
      for (const [start, end, ruleIndex] of spans) {
        count++;
        expect(start).toBeGreaterThanOrEqual(0);
        expect(end).toBeGreaterThan(start);
        expect(end).toBeLessThanOrEqual(text!.length);
        expect(tajweed.rules[ruleIndex]).toBeDefined();
      }
    }
    expect(count).toBe(tajweed.meta.verifiedSpans);
  });

  it("render segmen mengembalikan teks ayat persis", () => {
    for (const key of ["1:1", "1:2", "1:7", "2:255", "36:1", "114:6"]) {
      const text = verseText.get(key)!;
      const segments = applyTajweedSpans(
        text,
        tajweed.verses[key] ?? [],
        tajweed.rules,
      );
      expect(segments.map((segment) => segment.text).join("")).toBe(text);
    }
  });

  it("span tumpang tindih dimenangkan yang mulai paling akhir", () => {
    const segments = applyTajweedSpans(
      "abcdef",
      [
        [0, 4, 0],
        [2, 6, 1],
      ],
      ["ghunnah", "ikhfa"],
    );
    expect(segments).toEqual([
      { text: "ab", rule: "ghunnah" },
      { text: "cdef", rule: "ikhfa" },
    ]);
  });

  it("span tidak sah dibuang, teks tetap utuh", () => {
    const segments = applyTajweedSpans(
      "abc",
      [
        [-1, 2, 0],
        [2, 9, 0],
        [0, 2, 99],
      ],
      ["ghunnah"],
    );
    expect(segments).toEqual([{ text: "abc", rule: null }]);
  });

  it("legenda mengikuti hukum yang benar-benar muncul", () => {
    const legend = buildLegend(
      [
        [
          [0, 1, 0],
          [2, 3, 1],
          [4, 5, 0],
        ],
      ],
      ["ghunnah", "hukum_baru"],
    );
    expect(legend.map((entry) => entry.rule)).toEqual([
      "ghunnah",
      "hukum_baru",
    ]);
    expect(legend[0].name).toBe("Ghunnah");
    expect(legend[1].name).toBe("hukum_baru");
  });
});
