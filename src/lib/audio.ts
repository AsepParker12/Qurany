// Murotal EQuran.id: URL audio per ayat dan per surah ikut dibundel di
// public/data/quran-bundle.json (scripts/fetch-bundle.mjs), file audionya
// sendiri streaming online dari CDN EQuran.id. Enam qari, kunci "01"
// sampai "06" sesuai data EQuran, nama persis dari slug URL audionya.

export interface Reciter {
  id: string;
  name: string;
}

export const RECITERS: Reciter[] = [
  { id: "01", name: "Abdullah Al-Juhany" },
  { id: "02", name: "Abdul Muhsin Al-Qasim" },
  { id: "03", name: "Abdurrahman as-Sudais" },
  { id: "04", name: "Ibrahim Al-Dossari" },
  { id: "05", name: "Misyari Rasyid Al-Afasi" },
  { id: "06", name: "Yasser Al-Dosari" },
];

export function reciterIndex(reciterId: string): number {
  const index = RECITERS.findIndex((reciter) => reciter.id === reciterId);
  return index >= 0 ? index : 0;
}

export function reciterName(reciterId: string): string {
  return RECITERS[reciterIndex(reciterId)].name;
}

interface AudioBundleChapter {
  n: number;
  verseAudio?: string[][];
}

let audioPromise: Promise<Map<number, string[][]> | null> | null = null;

/** URL audio per ayat satu surah, dimuat sekali dari bundel. */
export function loadVerseAudio(
  chapterNumber: number,
): Promise<string[][] | null> {
  audioPromise ??= fetch(`${import.meta.env.BASE_URL}data/quran-bundle.json`)
    .then(async (response) => {
      if (!response.ok) return null;
      const data = (await response.json()) as {
        chapters: AudioBundleChapter[];
      };
      const map = new Map<number, string[][]>();
      for (const chapter of data.chapters) {
        if (Array.isArray(chapter.verseAudio)) {
          map.set(chapter.n, chapter.verseAudio);
        }
      }
      return map;
    })
    .catch(() => null);
  return audioPromise.then((map) => map?.get(chapterNumber) ?? null);
}

export function verseAudioUrl(
  verseAudio: string[][],
  verseNumber: number,
  reciterId: string,
): string | null {
  return verseAudio[verseNumber - 1]?.[reciterIndex(reciterId)] ?? null;
}
