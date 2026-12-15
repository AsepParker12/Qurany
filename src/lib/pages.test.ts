import { describe, expect, it } from "vitest";
import { buildPages, pageOfVerse } from "./pages";

// Awal halaman 1 sampai 9 mushaf Madinah, sama dengan yang tampil
// di video acuan Yaff: Halaman 2 Al-Baqarah 1-5, Halaman 3 6-16.
const STARTS: [number, number][] = [
  [1, 1],
  [2, 1],
  [2, 6],
  [2, 17],
  [2, 25],
  [2, 30],
  [2, 38],
  [2, 49],
  [2, 58],
];

const VERSES = [7, 286, 200, ...Array.from({ length: 111 }, () => 1)];

describe("halaman mushaf", () => {
  it("rentang halaman dari awal halaman berikutnya", () => {
    const pages = buildPages(STARTS, VERSES);
    expect(pages[0]).toEqual({
      page: 1,
      startChapter: 1,
      startVerse: 1,
      endChapter: 1,
      endVerse: 7,
    });
    expect(pages[1].endVerse).toBe(5);
    expect(pages[2].startVerse).toBe(6);
    expect(pages[2].endVerse).toBe(16);
  });

  it("halaman dari ayat terakhir dibaca", () => {
    expect(pageOfVerse(STARTS, VERSES, 1, 7)).toBe(1);
    expect(pageOfVerse(STARTS, VERSES, 2, 5)).toBe(2);
    expect(pageOfVerse(STARTS, VERSES, 2, 255)).toBe(9);
    expect(pageOfVerse([], VERSES, 2, 255)).toBeNull();
  });
});
