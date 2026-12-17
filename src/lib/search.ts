// Pencarian ayat offline dari data bundel yang sudah ada di aplikasi.
// Teks ayat, latin, dan arti dibaca apa adanya, tidak diubah. Yang
// dinormalisasi hanya salinan untuk pencocokan: huruf kecil, aksen
// latin dibuang, harakat dan tanda baca Arab dibuang, jadi "rahman",
// "raḥmān", dan "الرحمن" sama-sama ketemu.

export interface SearchEntry {
  chapter: number;
  chapterName: string;
  verse: number;
  arabic: string;
  latin: string;
  translation: string;
  normArabic: string;
  normLatin: string;
  normTranslation: string;
}

export interface SearchResult {
  entry: SearchEntry;
  matchedIn: "arabic" | "latin" | "translation";
}

interface BundleChapterLike {
  n: number;
  latin: string;
  verses: [string, string, string][];
}

// Harakat, tanwin, syaddah, tanda waqaf, dan kawan-kawannya.
const ARABIC_MARKS =
  /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED\u08D3-\u08FF\u0640]/g;

const ARABIC_VARIANTS: Record<string, string> = {
  "إ": "ا",
  "أ": "ا",
  "آ": "ا",
  "ٱ": "ا",
  "ى": "ي",
  "ة": "ه",
  "ؤ": "و",
  "ئ": "ي",
};

export function normalizeForSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036F]/g, "")
    .replace(ARABIC_MARKS, "")
    .replace(/[إأآٱىةؤئ]/g, (char) => ARABIC_VARIANTS[char] ?? char)
    .toLowerCase()
    .replace(/[‘’'`´]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Normalisasi sambil mengingat posisi tiap huruf hasil di teks asli,
// supaya kata yang ketemu bisa ditandai di teks aslinya.
function normalizeWithMap(text: string): { norm: string; map: number[] } {
  let norm = "";
  const map: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const piece = normalizeForSearch(text[i]);
    for (const char of piece) {
      norm += char;
      map.push(i);
    }
  }
  // Spasi ganda dan spasi tepi dari hasil per huruf dirapikan,
  // peta ikut disesuaikan.
  let clean = "";
  const cleanMap: number[] = [];
  for (let i = 0; i < norm.length; i += 1) {
    if (norm[i] === " " && (clean === "" || clean.endsWith(" "))) continue;
    clean += norm[i];
    cleanMap.push(map[i]);
  }
  if (clean.endsWith(" ")) {
    clean = clean.slice(0, -1);
    cleanMap.pop();
  }
  return { norm: clean, map: cleanMap };
}

export interface HighlightSegment {
  text: string;
  marked: boolean;
}

// Potong teks jadi bagian biasa dan bagian yang cocok dengan kata
// pencarian, untuk ditandai di hasil. Frasa utuh dicoba dulu, kalau
// tidak ada tiap kata ditandai sendiri-sendiri.
export function highlightSegments(
  text: string,
  query: string,
): HighlightSegment[] {
  const needle = normalizeForSearch(query);
  if (!needle || !text) return [{ text, marked: false }];
  const { norm, map } = normalizeWithMap(text);
  const ranges: [number, number][] = [];
  const addMatches = (part: string) => {
    let from = 0;
    for (;;) {
      const at = norm.indexOf(part, from);
      if (at === -1) return;
      const start = map[at];
      const endIndex = at + part.length - 1;
      let end = map[endIndex] + 1;
      // Harakat yang menempel di huruf terakhir ikut tertandai.
      while (end < text.length && normalizeForSearch(text[end]) === "") {
        end += 1;
      }
      ranges.push([start, end]);
      from = at + part.length;
    }
  };
  addMatches(needle);
  if (ranges.length === 0) {
    for (const token of needle.split(" ")) {
      if (token.length >= 2) addMatches(token);
    }
  }
  if (ranges.length === 0) return [{ text, marked: false }];
  ranges.sort((a, b) => a[0] - b[0]);
  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [start, end] of ranges) {
    if (start < cursor) continue;
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), marked: false });
    }
    segments.push({ text: text.slice(start, end), marked: true });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), marked: false });
  }
  return segments;
}

export function buildSearchIndex(
  chapters: BundleChapterLike[],
  english?: string[][],
): SearchEntry[] {
  const entries: SearchEntry[] = [];
  for (const chapter of chapters) {
    chapter.verses.forEach((verse, index) => {
      entries.push({
        chapter: chapter.n,
        chapterName: chapter.latin,
        verse: index + 1,
        arabic: verse[0],
        latin: verse[1].trim(),
        translation: english?.[chapter.n - 1]?.[index] ?? verse[2],
        normArabic: normalizeForSearch(verse[0]),
        normLatin: normalizeForSearch(verse[1]),
        normTranslation: normalizeForSearch(
          english?.[chapter.n - 1]?.[index] ?? verse[2],
        ),
      });
    });
  }
  return entries;
}

export const SEARCH_PAGE_SIZE = 30;

export function searchVerses(
  index: SearchEntry[],
  query: string,
  offset = 0,
  limit = SEARCH_PAGE_SIZE,
): { total: number; results: SearchResult[] } {
  const needle = normalizeForSearch(query);
  if (needle.length < 2) return { total: 0, results: [] };
  const tokens = needle.split(" ").filter(Boolean);
  const matches: SearchResult[] = [];
  for (const entry of index) {
    let matchedIn: SearchResult["matchedIn"] | null = null;
    if (entry.normArabic.includes(needle)) matchedIn = "arabic";
    else if (entry.normLatin.includes(needle)) matchedIn = "latin";
    else if (entry.normTranslation.includes(needle)) matchedIn = "translation";
    else if (tokens.length > 1) {
      // Frasa persis tidak ada: semua kata harus ada, boleh beda
      // kolom, misalnya satu kata di latin satu kata di arti.
      const combined = `${entry.normArabic} ${entry.normLatin} ${entry.normTranslation}`;
      if (tokens.every((token) => combined.includes(token))) {
        matchedIn = tokens.some((token) => entry.normTranslation.includes(token))
          ? "translation"
          : "latin";
      }
    }
    if (matchedIn) matches.push({ entry, matchedIn });
  }
  return {
    total: matches.length,
    results: matches.slice(offset, offset + limit),
  };
}

const indexPromises = new Map<string, Promise<SearchEntry[]>>();

// Indeks dibangun sekali dari bundel yang sama dengan data bacaan,
// lalu disimpan di memori selama aplikasi berjalan.
export function loadSearchIndex(
  language: "id" | "en" = "id",
): Promise<SearchEntry[]> {
  let promise = indexPromises.get(language);
  if (!promise) {
    promise = Promise.all([
      fetch(`${import.meta.env.BASE_URL}data/quran-bundle.json`).then((res) => {
        if (!res.ok) throw new Error("Data pencarian gagal dimuat.");
        return res.json() as Promise<{ chapters: BundleChapterLike[] }>;
      }),
      language === "en"
        ? fetch(`${import.meta.env.BASE_URL}data/translation-en.json`).then(
            (res) => {
              if (!res.ok) throw new Error("Data pencarian gagal dimuat.");
              return res.json() as Promise<{ chapters: string[][] }>;
            },
          )
        : Promise.resolve(null),
    ])
      .then(([bundle, english]) =>
        buildSearchIndex(bundle.chapters, english?.chapters),
      )
      .catch((err: unknown) => {
        indexPromises.delete(language);
        throw err;
      });
    indexPromises.set(language, promise);
  }
  return promise;
}
