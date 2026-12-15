import { describe, expect, it } from "vitest";
import {
  buildResourcesFilter,
  countsComplete,
  juzForVerse,
  parseVerseKey,
  parseVerseMapping,
  pickKemenagTranslation,
  syncDue,
} from "./quran";

// Semua data di file ini sintetis untuk tes logika. Bukan ayat, bukan
// terjemahan, dan tidak boleh diganti data asli dari sumber mana pun.

describe("pickKemenagTranslation", () => {
  it("memilih entri Kementerian Agama dari daftar, bukan menebak ID", () => {
    const picked = pickKemenagTranslation([
      { id: 11, name: "Contoh Inggris", author_name: "Penulis Contoh", language_name: "english" },
      {
        id: 22,
        name: "Contoh Indonesia",
        author_name: "Kementerian Agama Republik Indonesia",
        language_name: "indonesian",
      },
      { id: 33, name: "Contoh lain", author_name: "Penulis lain", language_name: "indonesian" },
    ]);
    expect(picked?.id).toBe(22);
  });

  it("mengenali nama resmi edisi Kemenag di daftar Quran Foundation", () => {
    const picked = pickKemenagTranslation([
      { id: 134, name: "King Fahad Quran Complex", author_name: "King Fahad Quran Complex", language_name: "indonesian" },
      { id: 141, name: "The Sabiq Company", author_name: "The Sabiq company", language_name: "indonesian" },
      {
        id: 33,
        name: "Indonesian Islamic Affairs Ministry",
        author_name: "Unknown",
        language_name: "indonesian",
        slug: "quran.id",
      },
    ]);
    expect(picked?.id).toBe(33);
  });

  it("mengembalikan null kalau kandidatnya tidak ada", () => {
    expect(
      pickKemenagTranslation([
        { id: 11, name: "Contoh", author_name: "Penulis", language_name: "english" },
      ]),
    ).toBeNull();
  });
});

describe("countsComplete", () => {
  it("hanya benar pada 114 surah, 6236 ayat, 30 juz", () => {
    expect(countsComplete({ chapters: 114, verses: 6236, juz: 30 })).toBe(true);
    expect(countsComplete({ chapters: 2, verses: 293, juz: 1 })).toBe(false);
  });
});

describe("syncDue", () => {
  it("jatuh tempo sesudah 7 hari", () => {
    const now = 100 * 24 * 60 * 60 * 1000;
    expect(syncDue(null, now)).toBe(true);
    expect(syncDue(now - 6 * 24 * 60 * 60 * 1000, now)).toBe(false);
    expect(syncDue(now - 7 * 24 * 60 * 60 * 1000, now)).toBe(true);
  });
});

describe("parseVerseMapping dan juzForVerse", () => {
  it("membaca rentang sintetis", () => {
    const ranges = parseVerseMapping('{"1":"1-7","2":"1-141"}');
    expect(ranges).toEqual([
      { chapter: 1, from: 1, to: 7 },
      { chapter: 2, from: 1, to: 141 },
    ]);
    expect(juzForVerse([{ juz_number: 1, ranges }], 2, 100)).toBe(1);
    expect(juzForVerse([{ juz_number: 1, ranges }], 2, 200)).toBeNull();
  });
});

describe("parseVerseKey", () => {
  it("menerima format surah:ayat", () => {
    expect(parseVerseKey("2:255")).toEqual({ chapter: 2, verse: 255 });
    expect(parseVerseKey("115:1")).toBeNull();
    expect(parseVerseKey("abc")).toBeNull();
  });
});

describe("buildResourcesFilter", () => {
  it("menyusun filter sync tahap 2", () => {
    expect(
      buildResourcesFilter({ translationId: 22, reciterId: 7, tafsirId: null }),
    ).toBe("quran_core:1;mushafs:4;translations:22;chapter_recitations:7");
  });
});
