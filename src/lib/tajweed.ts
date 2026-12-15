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
      "Hamzah ini hanya dibaca kalau kamu mulai membaca dari kata ini. Kalau disambung dari kata sebelumnya, hamzahnya dilewati. Contoh: اِهْدِنَا dibaca ihdinaa saat mulai dari kata itu.",
  },
  lam_shamsiyyah: {
    name: "Lam syamsiah",
    explanation:
      "Lam-nya tidak dibaca. Bunyi langsung masuk ke huruf sesudahnya yang bertasydid. Contoh: الشَّمْسُ dibaca asy-syamsu, bukan al-syamsu.",
  },
  silent: {
    name: "Huruf tidak dibaca",
    explanation:
      "Huruf ini ada tulisannya di mushaf, tapi tidak dibunyikan. Lewati saja saat membaca.",
  },
  madd_2: {
    name: "Mad asli",
    explanation:
      "Bunyi vokalnya dipanjangkan 2 ketukan, tidak lebih. Contoh: قَا dibaca qaa, bukan qa yang pendek.",
  },
  madd_munfasil: {
    name: "Mad jaiz munfasil",
    explanation:
      "Vokal panjang di akhir kata bertemu hamzah di awal kata berikutnya. Panjangkan 2, 4, atau 5 ketukan, pilih satu dan konsisten. Contoh: يَا أَيُّهَا dibaca yaa ayyuhaa.",
  },
  madd_muttasil: {
    name: "Mad wajib muttasil",
    explanation:
      "Vokal panjang bertemu hamzah dalam kata yang sama. Panjangkan 4 atau 5 ketukan. Contoh: جَاءَ dibaca jaa-a.",
  },
  madd_6: {
    name: "Mad lazim",
    explanation:
      "Bunyi vokalnya dipanjangkan 6 ketukan. Ini mad yang paling panjang. Contoh: الضَّالِّينَ dibaca adh-dhaaalliin.",
  },
  madd_246: {
    name: "Mad aridh lissukun",
    explanation:
      "Kalau kamu berhenti di kata ini, vokal sebelum huruf terakhir dipanjangkan 2, 4, atau 6 ketukan. Kalau bacaan disambung, cukup 2 ketukan seperti biasa.",
  },
  qalqalah: {
    name: "Qalqalah",
    explanation:
      "Huruf ق ط ب ج د yang mati bunyinya dipantulkan ringan, jangan ditahan dan jangan ditambah vokal. Contoh: قَدْ dibaca qad dengan pantulan kecil di huruf d.",
  },
  ikhfa: {
    name: "Ikhfa",
    explanation:
      "Nun mati atau tanwin (bunyi n di akhir kata, seperti an, in, un) bertemu salah satu huruf ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك. Bunyi n-nya disamarkan sambil berdengung 2 ketukan, lidah siap ke huruf sesudahnya tapi tidak menempel. Contoh: مِنْ قَبْلِ dibaca ming-qabli dengan dengung samar.",
  },
  ikhfa_shafawi: {
    name: "Ikhfa syafawi",
    explanation:
      "Mim mati bertemu huruf ba. Bibir dirapatkan ringan sambil berdengung 2 ketukan, bunyi mim-nya samar. Contoh: عَلَيْهِمْ بِهِمْ dibaca alaihim-bihim dengan mim yang samar.",
  },
  idghaam_ghunnah: {
    name: "Idgham bighunnah",
    explanation:
      "Nun atau mim yang bertasydid didengungkan dari hidung selama 2 ketukan. Contoh: إِنَّ dibaca inna dengan dengung yang ditahan sebentar.",
  },
  idghaam_no_ghunnah: {
    name: "Idgham bilaghunnah",
    explanation:
      "Nun mati atau tanwin (bunyi n di akhir kata) bertemu huruf lam atau ra. Bunyi n-nya melebur penuh ke huruf sesudahnya, tanpa dengung. Contoh: مِنْ رَبِّهِمْ dibaca mir-rabbihim.",
  },
  idghaam_shafawi: {
    name: "Idgham mimi",
    explanation:
      "Mim mati bertemu mim. Keduanya jadi satu bunyi mim yang didengungkan 2 ketukan. Contoh: لَهُمْ مَا dibaca lahum-maa.",
  },
  idghaam_mutajanisayn: {
    name: "Idgham mutajanisain",
    explanation:
      "Dua huruf yang tempat keluarnya sama bertemu, huruf pertama mati. Huruf pertama melebur ke huruf kedua. Contoh: قَدْ تَبَيَّنَ dibaca qat-tabayyana.",
  },
  idghaam_mutaqaribayn: {
    name: "Idgham mutaqaribain",
    explanation:
      "Dua huruf yang tempat keluarnya berdekatan bertemu, huruf pertama mati. Huruf pertama melebur ke huruf kedua. Contoh: قُلْ رَبِّ dibaca qur-rabbi.",
  },
  iqlab: {
    name: "Iqlab",
    explanation:
      "Nun mati atau tanwin (bunyi n di akhir kata) bertemu huruf ba. Bunyi n-nya berubah jadi mim yang samar sambil berdengung 2 ketukan, bibir dirapatkan ringan. Contoh: مِنْ بَعْدِ dibaca mim-ba’di.",
  },
  ghunnah: {
    name: "Ghunnah",
    explanation:
      "Nun atau mim bertasydid didengungkan dua harakat dari rongga hidung.",
  },
  waqf_lazim: {
    name: "Waqaf lazim",
    explanation:
      "Tanda mim kecil ini artinya wajib berhenti di sini. Kalau disambung, maknanya bisa berubah.",
  },
  waqf_aula: {
    name: "Al-waqfu aula",
    explanation:
      "Tanda qaf lam alif kecil ini artinya lebih baik berhenti di sini daripada disambung.",
  },
  waqf_muanaqah: {
    name: "Waqaf muanaqah",
    explanation:
      "Tanda tiga titik ini datang berpasangan. Berhenti di salah satu tandanya saja, jangan berhenti di kedua-duanya.",
  },
  waqf_jaiz: {
    name: "Waqaf jaiz",
    explanation:
      "Tanda jim kecil ini artinya boleh berhenti, boleh juga disambung. Dua-duanya sama baik.",
  },
  waqf_washlu_aula: {
    name: "Al-washlu aula",
    explanation:
      "Tanda shad lam alif kecil ini artinya lebih baik bacaan disambung daripada berhenti di sini.",
  },
  waqf_la_waqfa: {
    name: "La waqfa fih",
    explanation:
      "Tanda lam alif kecil ini artinya jangan berhenti di sini. Kalau terpaksa berhenti, ulangi dari kata sebelumnya.",
  },
  izhar_halqi: {
    name: "Izhar halqi",
    explanation:
      "Nun mati atau tanwin (bunyi n di akhir kata) bertemu huruf tenggorokan: hamzah, ha, ain, ha besar, ghain, atau kha. Bunyi n-nya dibaca jelas seperti biasa, tanpa dengung. Contoh: مِنْ عِلْمٍ dibaca min ’ilmin, huruf n-nya terdengar jelas.",
  },
  maddah_mark: {
    name: "Tanda maddah",
    explanation:
      "Tanda gelombang di atas huruf ini artinya vokal dipanjangkan lebih dari 2 ketukan. Panjang pastinya mengikuti hukum mad pada kata itu.",
  },
  ruku_mark: {
    name: "Tanda ruku",
    explanation:
      "Ain kecil di akhir ayat ini tanda akhir satu bagian bacaan (ruku). Ini penanda bagian saja, bukan hukum tajwid, cara membacanya tidak berubah.",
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
 * ditandai data tidak masuk legenda sebagai warna. Hukum ekstra yang
 * ditandai dari teks sendiri (waqaf, izhar halqi, alif kecil tegak)
 * masuk lewat extraRules.
 */
export function buildLegend(
  chapterSpans: TajweedSpan[][],
  rules: string[],
  extraRules: string[] = [],
): TajweedLegendEntry[] {
  const seen: string[] = [];
  for (const spans of chapterSpans) {
    for (const [, , ruleIndex] of spans) {
      const rule = rules[ruleIndex];
      if (rule && !seen.includes(rule)) seen.push(rule);
    }
  }
  for (const rule of extraRules) {
    if (!seen.includes(rule)) seen.push(rule);
  }
  return seen.map((rule) => {
    const info = TAJWEED_RULE_INFO[rule];
    return {
      rule,
      name: info?.name ?? rule,
      explanation:
        info?.explanation ??
        "Tanda ini datang dari data tajwid cpfair/quran-tajweed. Penjelasan Indonesianya belum ada di Alqurany, jadi namanya ditampilkan apa adanya dari data.",
    };
  });
}

export interface ColorSpan {
  start: number;
  end: number;
  rule: string;
}

/** Sama seperti applyTajweedSpans, tetapi span membawa nama hukumnya. */
export function applyColorSpans(
  text: string,
  spans: ColorSpan[],
): TajweedSegment[] {
  const rules: string[] = [];
  const indexed: TajweedSpan[] = spans.map((span) => {
    let index = rules.indexOf(span.rule);
    if (index < 0) {
      rules.push(span.rule);
      index = rules.length - 1;
    }
    return [span.start, span.end, index];
  });
  return applyTajweedSpans(text, indexed, rules);
}

// Tanda waqaf yang sudah tertulis di teks Kemenag bundel, diwarnai per
// tanda mengikuti Pedoman Tajwid Sistem Warna LPMQ: merah waqaf lazim
// dan al-waqfu aula, biru muanaqah dan jaiz, hijau al-washlu aula dan
// la waqfa fih. Pemetaan kode Unicode-nya:
//   U+06D8 mim kecil      = waqaf lazim
//   U+06D7 qaf lam alif   = al-waqfu aula
//   U+06DB tiga titik     = waqaf muanaqah
//   U+06DA jim kecil      = waqaf jaiz
//   U+06D6 shad lam alif  = al-washlu aula
//   U+06D9 lam alif kecil = la waqfa fih
// Tanda lain di teks (saktah, sajdah, rubu hizb, dan sebagainya) tidak
// masuk kelompok pedoman ini, jadi tidak diwarnai.
export const WAQF_MARKS: Record<string, string> = {
  "\u06d8": "waqf_lazim",
  "\u06d7": "waqf_aula",
  "\u06db": "waqf_muanaqah",
  "\u06da": "waqf_jaiz",
  "\u06d6": "waqf_washlu_aula",
  "\u06d9": "waqf_la_waqfa",
};

export function findWaqfSpans(text: string): ColorSpan[] {
  const spans: ColorSpan[] = [];
  for (let i = 0; i < text.length; i++) {
    const rule = WAQF_MARKS[text[i]];
    if (rule) spans.push({ start: i, end: i + 1, rule });
  }
  return spans;
}

const TANWIN = new Set(["\u064b", "\u064c", "\u064d"]);
const SUKUN = "\u0652";
const THROAT = new Set([..."\u0621\u0623\u0625\u0622\u0624\u0626\u0647\u0639\u062d\u063a\u062e"]);
const VOWELS = new Set(["\u064e", "\u0650", "\u064f"]);

interface LetterUnit {
  letter: string;
  start: number;
  end: number;
  marks: string[];
}

// Pecah teks jadi huruf beserta tanda bacanya. Spasi dan tanda waqaf
// dilewati sebagai pemisah, bukan huruf. Tanda gabung lain menempel ke
// huruf sebelumnya.
function letterUnits(text: string): LetterUnit[] {
  const units: LetterUnit[] = [];
  let i = 0;
  while (i < text.length) {
    const char = text[i];
    if (/\p{L}/u.test(char)) {
      let end = i + 1;
      const marks: string[] = [];
      while (end < text.length && /\p{Mn}/u.test(text[end])) {
        if (!WAQF_MARKS[text[end]] && !(text[end] >= "\u06d6" && text[end] <= "\u06dc")) {
          marks.push(text[end]);
        }
        end++;
      }
      units.push({ letter: char, start: i, end, marks });
      i = end;
    } else {
      i++;
    }
  }
  return units;
}

/**
 * Izhar halqi ditandai dari teks bundel sendiri: nun sukun atau
 * tanwin, huruf berikutnya huruf tenggorokan (hamzah dan bentuknya,
 * ha, ain, ha besar, ghain, kha; alif berharakat di awal kata
 * dihitung hamzah). Mim sukun sengaja tidak diwarnai, karena itu
 * bacaan normal; yang istimewa hanya mim sukun ketemu mim (idgham
 * mimi) dan ketemu ba (ikhfa syafawi), keduanya sudah ditandai data
 * cpfair. Hamzah washal
 * dilewati, yang menentukan huruf sesudahnya karena washal tidak
 * dibunyikan saat disambung. Ayat terakhir tidak dinilai ke ayat
 * berikutnya. Span yang tumpang tindih dengan span tajwid cpfair yang
 * sudah terverifikasi dibuang, tidak ditimpa. Warna izhar ini ekstra
 * di luar Pedoman Tajwid Sistem Warna LPMQ, yang memang tidak
 * mewarnai izhar.
 */
export function findIzharSpans(
  text: string,
  existing: { start: number; end: number }[] = [],
): ColorSpan[] {
  const units = letterUnits(text);
  const spans: ColorSpan[] = [];
  for (let index = 0; index < units.length - 1; index++) {
    const unit = units[index];
    let next = units[index + 1];
    if (next.letter === "\u0671" && units[index + 2]) {
      next = units[index + 2];
    }
    const tanwin = unit.marks.some((mark) => TANWIN.has(mark));
    const nunSukun = unit.letter === "\u0646" && unit.marks.includes(SUKUN);
    let rule: string | null = null;
    if (
      (tanwin || nunSukun) &&
      (THROAT.has(next.letter) ||
        (next.letter === "\u0627" &&
          next.marks.some((mark) => VOWELS.has(mark))))
    ) {
      rule = "izhar_halqi";
    }
    if (!rule) continue;
    const overlaps = existing.some(
      (span) => span.start < unit.end && unit.start < span.end,
    );
    if (!overlaps) spans.push({ start: unit.start, end: unit.end, rule });
  }
  return spans;
}

export const IZHAR_NOTE =
  "Warna tanda berhenti mengikuti pedoman tajwid warna LPMQ. Izhar halqi ikut diwarnai sebagai tambahan supaya gampang dikenali. Mim mati tidak diwarnai karena itu bacaan biasa, kecuali bertemu mim atau ba yang memang ada hukumnya.";

/**
 * Alif kecil tegak (U+0670) adalah tanda mad asli dua harakat dari
 * karakternya sendiri, misalnya di lafaz Allah dan ar-Rahman. Span
 * cpfair tidak menandainya di semua posisi, jadi tanda ini diwarnai
 * madd_2 langsung dari karakternya, kecuali yang sudah tercakup span
 * cpfair yang ada supaya tidak tumpang tindih.
 */
export function findSuperscriptAlefSpans(
  text: string,
  existing: { start: number; end: number }[] = [],
): ColorSpan[] {
  const spans: ColorSpan[] = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== "\u0670") continue;
    const covered = existing.some(
      (span) => span.start <= i && i < span.end,
    );
    if (!covered) spans.push({ start: i, end: i + 1, rule: "madd_2" });
  }
  return spans;
}

/**
 * Tanda lain yang hukumnya jelas dari karakternya sendiri dan belum
 * tercakup span cpfair, diwarnai langsung dari karakternya:
 * - Maddah U+0653 dan maddah kecil U+06E4: tanda mad dipanjangkan
 *   lebih dari dua harakat. Panjang pastinya tergantung hukum mad di
 *   kata itu (munfasil, muttasil, atau lazim), jadi kategorinya
 *   sendiri, "maddah_mark", bukan ditebak ke salah satu hukum mad.
 * - Dammah terbalik U+0657 dan alif kecil bawah U+0656 pada ha:
 *   mad dua harakat, diwarnai "madd_2" seperti mad asli.
 * - Ain kecil U+08D6: tanda akhir ruku di akhir ayat, penanda
 *   bagian bacaan, bukan iqlab. Di bundel 542 dari 562 tanda ini
 *   persis di akhir ayat dan tidak berkorelasi dengan span iqlab,
 *   jadi kategorinya sendiri, "ruku_mark".
 * Tanda yang sudah tercakup span cpfair dilewati supaya tidak
 * tumpang tindih.
 */
const EXTRA_MARKS: Record<string, string> = {
  "\u0653": "maddah_mark",
  "\u06e4": "maddah_mark",
  "\u0657": "madd_2",
  "\u0656": "madd_2",
  "\u08d6": "ruku_mark",
};

export function findExtraMarkSpans(
  text: string,
  existing: { start: number; end: number }[] = [],
): ColorSpan[] {
  const spans: ColorSpan[] = [];
  for (let i = 0; i < text.length; i++) {
    const rule = EXTRA_MARKS[text[i]];
    if (!rule) continue;
    const covered = existing.some(
      (span) => span.start <= i && i < span.end,
    );
    if (!covered) spans.push({ start: i, end: i + 1, rule });
  }
  return spans;
}
