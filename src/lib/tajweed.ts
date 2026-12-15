// Tajwid berwarna di atas teks bundel Kemenag.
//
// Sumber tanda: anotasi cpfair/quran-tajweed (CC BY 4.0) yang dipetakan
// dan diverifikasi huruf per huruf ke teks Kemenag oleh
// scripts/build-tajweed.mjs. Hasilnya public/data/tajweed-bundle.json,
// berisi per ayat daftar span [start, end, indeks hukum] dengan indeks
// karakter ke teks Arab bundel. File ini hanya membaca span yang sudah
// terverifikasi itu. Ia tidak menentukan hukum tajwid sendiri, tidak
// menambah kategori, dan tidak mengubah teks: menggabungkan semua segmen
// hasil applyTajweedSpans menghasilkan teks ayat yang sama persis. Itu
// dibuktikan di tajweed.test.ts.

export interface TajweedSegment {
  text: string;
  /** Nama hukum dari data cpfair, misalnya "ghunnah". Null untuk teks biasa. */
  rule: string | null;
}

export interface TajweedRuleInfo {
  /** Nama hukum dalam Bahasa Indonesia untuk legenda dan penjelasan. */
  name: string;
  /** Penjelasan singkat cara membacanya. */
  explanation: string;
}

// Nama dan penjelasan untuk hukum yang ada di data cpfair. Hukum yang
// tidak ada di daftar ini tetap diwarnai dan tetap masuk legenda dengan
// nama apa adanya, karena legenda mengikuti data, bukan daftar ini.
export const TAJWEED_RULE_INFO: Record<string, TajweedRuleInfo> = {
  hamzat_wasl: {
    name: "Hamzah washal",
    explanation:
      "Hamzah ini dibaca kalau kamu mulai membaca dari kata ini, dan dilewati kalau bacaan disambung dari kata sebelumnya.",
  },
  lam_shamsiyyah: {
    name: "Lam syamsiah",
    explanation:
      "Lam pada kata sandang ini tidak dibaca. Bunyinya masuk ke huruf sesudahnya, yang ditandai tasydid.",
  },
  silent: {
    name: "Huruf tidak dibaca",
    explanation:
      "Huruf ini tertulis di mushaf, tetapi tidak dibunyikan saat dibaca.",
  },
  madd_2: {
    name: "Mad asli",
    explanation: "Panjangkan bunyinya dua harakat, tidak lebih.",
  },
  madd_munfasil: {
    name: "Mad jaiz munfasil",
    explanation:
      "Huruf mad di akhir kata bertemu hamzah di awal kata berikutnya. Panjangnya boleh dua, empat, atau lima harakat, pilih satu dan konsisten.",
  },
  madd_muttasil: {
    name: "Mad wajib muttasil",
    explanation:
      "Huruf mad bertemu hamzah dalam satu kata. Panjangkan empat atau lima harakat.",
  },
  madd_6: {
    name: "Mad lazim",
    explanation: "Panjangkan enam harakat. Ini mad yang paling panjang.",
  },
  madd_246: {
    name: "Mad aridh lissukun",
    explanation:
      "Huruf mad sebelum huruf terakhir yang disukunkan karena berhenti. Kalau berhenti di sini, panjangkan dua, empat, atau enam harakat. Kalau disambung, baca dua harakat seperti biasa.",
  },
  qalqalah: {
    name: "Qalqalah",
    explanation:
      "Huruf ini dipantulkan bunyinya, jangan ditahan dan jangan diberi harakat tambahan.",
  },
  ikhfa: {
    name: "Ikhfa",
    explanation:
      "Nun sukun atau tanwin dibaca samar sambil berdengung sebelum huruf berikutnya, lidah tidak menempel penuh.",
  },
  ikhfa_shafawi: {
    name: "Ikhfa syafawi",
    explanation:
      "Mim sukun bertemu ba. Bibir dirapatkan ringan sambil berdengung, bunyi mim-nya samar.",
  },
  idghaam_ghunnah: {
    name: "Idgham bighunnah",
    explanation:
      "Nun sukun atau tanwin masuk ke huruf berikutnya sambil berdengung dua harakat.",
  },
  idghaam_no_ghunnah: {
    name: "Idgham bilaghunnah",
    explanation:
      "Nun sukun atau tanwin masuk penuh ke huruf berikutnya, tanpa dengung.",
  },
  idghaam_shafawi: {
    name: "Idgham mimi",
    explanation:
      "Mim sukun bertemu mim. Keduanya dilebur jadi satu bunyi mim sambil berdengung.",
  },
  idghaam_mutajanisayn: {
    name: "Idgham mutajanisain",
    explanation:
      "Dua huruf yang makhrajnya sama bertemu. Huruf pertama masuk ke huruf kedua.",
  },
  idghaam_mutaqaribayn: {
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

export type TajweedSpan = [start: number, end: number, ruleIndex: number];

export interface TajweedBundle {
  rules: string[];
  verses: Record<string, TajweedSpan[]>;
}

let bundlePromise: Promise<TajweedBundle | null> | null = null;

/** Muat data tajwid bundel sekali. Gagal muat berarti tanpa warna, bukan error. */
export function loadTajweedBundle(): Promise<TajweedBundle | null> {
  bundlePromise ??= fetch("/data/tajweed-bundle.json")
    .then(async (response) => {
      if (!response.ok) return null;
      const data = (await response.json()) as TajweedBundle;
      if (!Array.isArray(data.rules) || typeof data.verses !== "object") {
        return null;
      }
      return data;
    })
    .catch(() => null);
  return bundlePromise;
}

/**
 * Bagi teks ayat jadi segmen berwarna dan polos mengikuti span data.
 * Span yang tumpang tindih dimenangkan span yang mulai paling akhir,
 * lalu yang paling pendek, supaya hukum yang lebih khusus yang tampil.
 * Teks hasil gabungan segmen sama persis dengan teks masukan.
 */
export function applyTajweedSpans(
  text: string,
  spans: TajweedSpan[],
  rules: string[],
): TajweedSegment[] {
  const valid = spans.filter(
    ([start, end, ruleIndex]) =>
      start >= 0 && end > start && end <= text.length && rules[ruleIndex],
  );
  if (valid.length === 0) return [{ text, rule: null }];

  const boundaries = new Set<number>([0, text.length]);
  for (const [start, end] of valid) {
    boundaries.add(start);
    boundaries.add(end);
  }
  const points = [...boundaries].sort((a, b) => a - b);
  const segments: TajweedSegment[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    if (end <= start) continue;
    let winner: TajweedSpan | null = null;
    for (const span of valid) {
      if (span[0] <= start && span[1] >= end) {
        if (
          !winner ||
          span[0] > winner[0] ||
          (span[0] === winner[0] && span[1] < winner[1])
        ) {
          winner = span;
        }
      }
    }
    const rule = winner ? rules[winner[2]] : null;
    const piece = text.slice(start, end);
    const previous = segments[segments.length - 1];
    if (previous && previous.rule === rule) {
      previous.text += piece;
    } else {
      segments.push({ text: piece, rule });
    }
  }
  return segments;
}

export interface TajweedLegendEntry {
  rule: string;
  name: string;
  explanation: string;
}

/**
 * Legenda dibangun dari hukum yang benar-benar muncul di span surah yang
 * sedang dibuka, urut sesuai kemunculan pertamanya. Hukum yang tidak
 * ditandai data tidak masuk legenda sebagai warna. Izhar halqi dan izhar
 * syafawi termasuk yang tidak ditandai, jadi keduanya hanya dijelaskan
 * sebagai catatan, bukan diwarnai.
 */
export function buildLegend(
  chapterSpans: TajweedSpan[][],
  rules: string[],
): TajweedLegendEntry[] {
  const seen: string[] = [];
  for (const spans of chapterSpans) {
    for (const [, , ruleIndex] of spans) {
      const rule = rules[ruleIndex];
      if (rule && !seen.includes(rule)) seen.push(rule);
    }
  }
  return seen.map((rule) => {
    const info = TAJWEED_RULE_INFO[rule];
    return {
      rule,
      name: info?.name ?? rule,
      explanation:
        info?.explanation ??
        "Tanda ini datang dari data tajwid cpfair/quran-tajweed. Penjelasan Indonesianya belum ada di Qurany, jadi namanya ditampilkan apa adanya dari data.",
    };
  });
}

export const IZHAR_NOTE =
  "Izhar halqi dan izhar syafawi tidak ditandai warna di data tajwid, jadi di Qurany keduanya juga tidak diwarnai. Nun sukun, tanwin, atau mim sukun yang tidak berwarna dan tidak masuk hukum lain dibaca jelas seperti biasa.";
