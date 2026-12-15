// Murotal EQuran.id: file audio streaming online dari CDN EQuran.id.
// URL per ayat polanya tetap dan terverifikasi untuk semua 6.236 ayat
// kali 6 qari saat bundel dibuat (scripts/fetch-bundle.mjs), jadi URL
// diturunkan dari nomor surah, ayat, dan slug qari, tidak disimpan
// satu-satu di bundel. Kunci qari "01" sampai "06" sesuai data EQuran.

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

const RECITER_SLUGS = ["Abdullah-Al-Juhany", "Abdul-Muhsin-Al-Qasim", "Abdurrahman-as-Sudais", "Ibrahim-Al-Dossari", "Misyari-Rasyid-Al-Afasi", "Yasser-Al-Dosari"];

export function verseAudioUrl(
  chapterNumber: number,
  verseNumber: number,
  reciterId: string,
): string {
  const slug = RECITER_SLUGS[reciterIndex(reciterId)];
  const file = `${String(chapterNumber).padStart(3, "0")}${String(verseNumber).padStart(3, "0")}.mp3`;
  return `https://cdn.equran.id/audio-partial/${slug}/${file}`;
}
