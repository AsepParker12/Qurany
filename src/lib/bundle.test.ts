import { describe, expect, it } from "vitest";
import bundleJson from "../../public/data/quran-bundle.json";

// Validasi file bundel yang benar-benar dikirim di aplikasi:
// public/data/quran-bundle.json hasil scripts/fetch-bundle.mjs.
// Teks Arab dan terjemahan Kemenag lewat EQuran.id, batas juz metadata
// Tanzil CC BY. Tes ini tidak mengubah teks apa pun.

interface BundleChapter {
  n: number;
  name: string;
  latin: string;
  arti: string;
  ayat: number;
  tempat: string;
  audio: Record<string, string>;
  verseAudio: string[][];
  verses: [string, string, string][];
}

interface BundleJuz {
  juz: number;
  start: [number, number];
  count: number;
  mapping: Record<string, string>;
}

const bundle = bundleJson as unknown as {
  juz: BundleJuz[];
  chapters: BundleChapter[];
};

describe("bundel data Al-Qur'an", () => {
  it("114 surah berurutan, total 6236 ayat, teks tidak kosong", () => {
    expect(bundle.chapters).toHaveLength(114);
    let total = 0;
    bundle.chapters.forEach((chapter, index) => {
      expect(chapter.n).toBe(index + 1);
      expect(chapter.verses).toHaveLength(chapter.ayat);
      expect(chapter.latin.trim()).not.toBe("");
      expect(chapter.name.trim()).not.toBe("");
      for (const [arab, , indonesia] of chapter.verses) {
        expect(arab.trim()).not.toBe("");
        expect(indonesia.trim()).not.toBe("");
      }
      total += chapter.verses.length;
    });
    expect(total).toBe(6236);
  });

  it("30 juz, rentangnya menutup semua ayat tepat sekali", () => {
    expect(bundle.juz).toHaveLength(30);
    const covered = new Set<string>();
    bundle.juz.forEach((bound, index) => {
      expect(bound.juz).toBe(index + 1);
      let count = 0;
      for (const [sura, range] of Object.entries(bound.mapping)) {
        const [from, to] = range.split("-").map(Number);
        for (let aya = from; aya <= to; aya += 1) {
          const key = `${sura}:${aya}`;
          expect(covered.has(key)).toBe(false);
          covered.add(key);
          count += 1;
        }
      }
      expect(count).toBe(bound.count);
    });
    expect(covered.size).toBe(6236);
  });

  it("URL audio per surah dan per ayat 6 qari ikut dibundel", () => {
    let verseUrls = 0;
    for (const chapter of bundle.chapters) {
      const urls = Object.values(chapter.audio);
      expect(urls).toHaveLength(6);
      for (const url of urls) expect(url).toMatch(/^https:\/\/cdn\.equran\.id\//);
      expect(chapter.verseAudio).toHaveLength(chapter.ayat);
      for (const ayatUrls of chapter.verseAudio) {
        expect(ayatUrls).toHaveLength(6);
        for (const url of ayatUrls) {
          expect(url).toMatch(/^https:\/\/cdn\.equran\.id\/audio-partial\//);
          verseUrls++;
        }
      }
    }
    expect(verseUrls).toBe(6236 * 6);
  });
});
