// Tajwid berwarna tahap 3.
//
// Satu-satunya sumber tanda tajwid adalah field text_uthmani_tajweed per
// kata dari quran_core:1, hasil Content Sync Quran Foundation. Formatnya
// teks Utsmani dengan tag <tajweed class=nama_hukum>...</tajweed> dan
// <span class=end>...</span> untuk penanda akhir ayat, sesuai dokumentasi
// resmi Quran Foundation. File ini hanya membaca tag yang sudah ada di
// data. Ia tidak menentukan hukum tajwid sendiri, tidak menambah kategori,
// dan tidak mengubah satu karakter pun dari teks sumber: menggabungkan
// semua segmen hasil parse menghasilkan teks yang sama persis dengan teks
// sumber tanpa tag-nya. Itu dibuktikan di tajweed.test.ts.

export interface TajweedSegment {
  text: string;
  /** Nama class dari data, misalnya "ghunnah". Null untuk teks biasa. */
  rule: string | null;
}

export interface TajweedRuleInfo {
  /** Nama hukum dalam Bahasa Indonesia untuk legenda dan penjelasan. */
  name: string;
  /** Penjelasan singkat cara membacanya. */
  explanation: string;
}

// Nama dan penjelasan untuk class yang dikenal dari data Quran Foundation.
// Class yang tidak ada di daftar ini tetap diwarnai dan tetap masuk legenda
// dengan nama class apa adanya, karena legenda mengikuti data, bukan daftar
// ini. Daftar ini hanya memberi nama Indonesia dan penjelasan.
export const TAJWEED_RULE_INFO: Record<string, TajweedRuleInfo> = {
  ham_wasl: {
    name: "Hamzah washal",
    explanation:
      "Hamzah ini dibaca kalau kamu mulai membaca dari kata ini, dan dilewati kalau bacaan disambung dari kata sebelumnya.",
  },
  laam_shamsiyah: {
    name: "Lam syamsiah",
    explanation:
      "Lam pada kata sandang ini tidak dibaca. Bunyinya masuk ke huruf sesudahnya, yang ditandai tasydid.",
  },
  slnt: {
    name: "Huruf tidak dibaca",
    explanation:
      "Huruf ini tertulis di mushaf, tetapi tidak dibunyikan saat dibaca.",
  },
  madda_normal: {
    name: "Mad asli",
    explanation: "Panjangkan bunyinya dua harakat, tidak lebih.",
  },
  madda_permissible: {
    name: "Mad jaiz munfasil",
    explanation:
      "Huruf mad di akhir kata bertemu hamzah di awal kata berikutnya. Panjangnya boleh dua, empat, atau lima harakat, pilih satu dan konsisten.",
  },
  madda_obligatory: {
    name: "Mad wajib muttasil",
    explanation:
      "Huruf mad bertemu hamzah dalam satu kata. Panjangkan empat atau lima harakat.",
  },
  madda_necessary: {
    name: "Mad lazim",
    explanation: "Panjangkan enam harakat. Ini mad yang paling panjang.",
  },
  qalaqah: {
    name: "Qalqalah",
    explanation:
      "Huruf ini dipantulkan bunyinya, jangan ditahan dan jangan diberi harakat tambahan.",
  },
  ikhafa: {
    name: "Ikhfa",
    explanation:
      "Nun sukun atau tanwin dibaca samar sambil berdengung sebelum huruf berikutnya, lidah tidak menempel penuh.",
  },
  ikhafa_shafawi: {
    name: "Ikhfa syafawi",
    explanation:
      "Mim sukun bertemu ba. Bibir dirapatkan ringan sambil berdengung, bunyi mim-nya samar.",
  },
  idgham_ghunnah: {
    name: "Idgham bighunnah",
    explanation:
      "Nun sukun atau tanwin masuk ke huruf berikutnya sambil berdengung dua harakat.",
  },
  idgham_wo_ghunnah: {
    name: "Idgham bilaghunnah",
    explanation:
      "Nun sukun atau tanwin masuk penuh ke huruf berikutnya, tanpa dengung.",
  },
  idgham_shafawi: {
    name: "Idgham mimi",
    explanation:
      "Mim sukun bertemu mim. Keduanya dilebur jadi satu bunyi mim sambil berdengung.",
  },
  idgham_mutajanisayn: {
    name: "Idgham mutajanisain",
    explanation:
      "Dua huruf yang makhrajnya sama bertemu. Huruf pertama masuk ke huruf kedua.",
  },
  idgham_mutaqaribayn: {
    name: "Idgham mutaqaribain",
    explanation:
      "Dua huruf yang makhrajnya berdekatan bertemu. Huruf pertama masuk ke huruf kedua.",
  },
  iqlab: {
    name: "Iqlab",
    explanation:
      "Nun sukun atau tanwin berubah jadi bunyi mim yang samar sambil berdengung, karena bertemu ba.",
  },
  ghunnah: {
    name: "Ghunnah",
    explanation:
      "Nun atau mim bertasydid didengungkan dua harakat dari rongga hidung.",
  },
};

/** Penanda akhir ayat dari data, bukan hukum tajwid. */
export const END_MARKER_CLASS = "end";

const TAG_PATTERN = /<\/?([a-zA-Z][a-zA-Z0-9]*)(?:\s+class=([A-Za-z0-9_-]+))?\s*>/g;

function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

/**
 * Parse satu kata teks tajwid dari data menjadi segmen teks dan hukumnya.
 * Karakter di luar tag dipertahankan apa adanya, urutannya tidak berubah.
 * Tag yang tidak dikenal atau tidak tertutup tidak membuang teks: isinya
 * tetap keluar sebagai segmen.
 */
export function parseTajweed(raw: string): TajweedSegment[] {
  const segments: TajweedSegment[] = [];
  const stack: (string | null)[] = [];
  let lastIndex = 0;

  const pushText = (text: string) => {
    if (!text) return;
    const rule = stack.length > 0 ? stack[stack.length - 1] : null;
    const decoded = decodeEntities(text);
    const previous = segments[segments.length - 1];
    if (previous && previous.rule === rule) {
      previous.text += decoded;
    } else {
      segments.push({ text: decoded, rule });
    }
  };

  for (const match of raw.matchAll(TAG_PATTERN)) {
    const [tag, , className] = match;
    const index = match.index ?? 0;
    pushText(raw.slice(lastIndex, index));
    if (tag.startsWith("</")) {
      stack.pop();
    } else {
      stack.push(className ?? null);
    }
    lastIndex = index + tag.length;
  }
  pushText(raw.slice(lastIndex));
  return segments;
}

/** Teks polos hasil parse, untuk membuktikan tidak ada karakter yang hilang. */
export function tajweedPlainText(segments: TajweedSegment[]): string {
  return segments.map((segment) => segment.text).join("");
}

export interface TajweedLegendEntry {
  rule: string;
  name: string;
  explanation: string;
}

/**
 * Legenda dibangun dari class yang benar-benar muncul di data yang sedang
 * ditampilkan, urut sesuai kemunculan pertamanya. Hukum yang tidak
 * ditandai data tidak masuk legenda sebagai warna. Izhar halqi dan izhar
 * syafawi termasuk yang tidak ditandai, jadi keduanya hanya dijelaskan
 * sebagai catatan, bukan diwarnai.
 */
export function buildLegend(
  words: { text_tajweed: string | null }[],
): TajweedLegendEntry[] {
  const seen: string[] = [];
  for (const word of words) {
    if (!word.text_tajweed) continue;
    for (const segment of parseTajweed(word.text_tajweed)) {
      if (
        segment.rule &&
        segment.rule !== END_MARKER_CLASS &&
        !seen.includes(segment.rule)
      ) {
        seen.push(segment.rule);
      }
    }
  }
  return seen.map((rule) => {
    const info = TAJWEED_RULE_INFO[rule];
    return {
      rule,
      name: info?.name ?? rule,
      explanation:
        info?.explanation ??
        "Tanda ini datang dari data tajwid Quran Foundation. Penjelasan Indonesianya belum ada di Qurany, jadi namanya ditampilkan apa adanya dari data.",
    };
  });
}

export const IZHAR_NOTE =
  "Izhar halqi dan izhar syafawi tidak ditandai warna di data Quran Foundation, jadi di Qurany keduanya juga tidak diwarnai. Nun sukun, tanwin, atau mim sukun yang tidak berwarna dan tidak masuk hukum lain dibaca jelas seperti biasa.";
