// Batas halaman mushaf Madinah 604 halaman, metadata Tanzil
// Project (CC BY), dibundel saat build ke data/pages.json oleh
// scripts/fetch-pages.mjs. Di sini hanya hitungan rentangnya:
// halaman berisi ayat dari awal halaman itu sampai sebelum awal
// halaman berikutnya.

export interface MushafPage {
  page: number;
  startChapter: number;
  startVerse: number;
  endChapter: number;
  endVerse: number;
}

type PageStart = [number, number];

// chaptersVerses: jumlah ayat tiap surah urut 1 sampai 114.
export function buildPages(
  starts: PageStart[],
  chaptersVerses: number[],
): MushafPage[] {
  if (chaptersVerses.length !== 114) return [];
  const offsets = [0];
  for (let i = 0; i < 114; i += 1) {
    offsets[i + 1] = offsets[i] + chaptersVerses[i];
  }
  const total = offsets[114];
  const toGlobal = (chapter: number, verse: number) =>
    offsets[chapter - 1] + verse;
  const fromGlobal = (global: number): [number, number] => {
    let chapter = 1;
    while (chapter < 114 && offsets[chapter] < global) chapter += 1;
    return [chapter, global - offsets[chapter - 1]];
  };
  return starts.map(([startChapter, startVerse], index) => {
    const next = starts[index + 1];
    const endGlobal = next ? toGlobal(next[0], next[1]) - 1 : total;
    const [endChapter, endVerse] = fromGlobal(endGlobal);
    return {
      page: index + 1,
      startChapter,
      startVerse,
      endChapter,
      endVerse,
    };
  });
}

export function pageOfVerse(
  starts: PageStart[],
  chaptersVerses: number[],
  chapter: number,
  verse: number,
): number | null {
  if (starts.length === 0 || chaptersVerses.length !== 114) return null;
  const offsets = [0];
  for (let i = 0; i < 114; i += 1) {
    offsets[i + 1] = offsets[i] + chaptersVerses[i];
  }
  const global = offsets[chapter - 1] + verse;
  let page: number | null = null;
  starts.forEach(([startChapter, startVerse], index) => {
    if (offsets[startChapter - 1] + startVerse <= global) page = index + 1;
  });
  return page;
}

let startsPromise: Promise<PageStart[]> | null = null;

// Dimuat sekali saat tab Halaman atau dialog Lanjut Membaca dibuka.
export function loadPageStarts(): Promise<PageStart[]> {
  if (!startsPromise) {
    startsPromise = fetch(`${import.meta.env.BASE_URL}data/pages.json`)
      .then((res) => {
        if (!res.ok) throw new Error("Data halaman gagal dimuat.");
        return res.json() as Promise<{ pages: PageStart[] }>;
      })
      .then((data) => {
        if (!Array.isArray(data.pages) || data.pages.length !== 604) {
          throw new Error("Data halaman tidak lengkap.");
        }
        return data.pages;
      })
      .catch((err: unknown) => {
        startsPromise = null;
        throw err;
      });
  }
  return startsPromise;
}
