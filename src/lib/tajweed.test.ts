import { describe, expect, it } from "vitest";
import quranBundleJson from "../../public/data/quran-bundle.json";
import tajweedBundleJson from "../../public/data/tajweed-bundle.json";
import {
  applyColorSpans,
  applyTajweedSpans,
  buildLegend,
  findAdditionalTajweedSpans,
  findExtraMarkSpans,
  findIzharSpans,
  findSuperscriptAlefSpans,
  findWaqfSpans,
  IZHAR_NOTE,
  TAJWEED_RULE_INFO,
  type TajweedBundle,
} from "./tajweed";

// Data tajwid hasil scripts/build-tajweed.mjs: anotasi cpfair/quran-tajweed
// (CC BY 4.0) dipetakan dan diverifikasi ke teks Kemenag bundel. Tes ini
// membuktikan span-nya sah terhadap teks bundel yang benar-benar dikirim
// dan render segmen tidak mengubah teks ayat.

const tajweed = tajweedBundleJson as unknown as TajweedBundle & {
  meta: { totalSpans: number; verifiedSpans: number; droppedSpans: number };
};
const quran = quranBundleJson as unknown as {
  chapters: { n: number; verses: [string, string, string][] }[];
};
const verseText = new Map<string, string>();
for (const chapter of quran.chapters) {
  chapter.verses.forEach((verse, index) => {
    verseText.set(`${chapter.n}:${index + 1}`, verse[0]);
  });
}

describe("bundel tajwid cpfair terverifikasi", () => {
  it("cakupan verifikasi di atas 99 persen dan semua hukum utama ada", () => {
    expect(tajweed.meta.totalSpans).toBe(60057);
    expect(tajweed.meta.verifiedSpans).toBeGreaterThan(59400);
    expect(tajweed.meta.verifiedSpans + tajweed.meta.droppedSpans).toBe(
      tajweed.meta.totalSpans,
    );
    for (const rule of [
      "ghunnah",
      "ikhfa",
      "idghaam_ghunnah",
      "iqlab",
      "qalqalah",
      "madd_2",
      "madd_muttasil",
      "madd_munfasil",
      "madd_6",
      "hamzat_wasl",
      "lam_shamsiyyah",
    ]) {
      expect(tajweed.rules).toContain(rule);
    }
  });

  it("semua span berada di dalam teks ayat bundel", () => {
    let count = 0;
    for (const [key, spans] of Object.entries(tajweed.verses)) {
      const text = verseText.get(key);
      expect(text, `ayat ${key} ada di bundel`).toBeDefined();
      for (const [start, end, ruleIndex] of spans) {
        count++;
        expect(start).toBeGreaterThanOrEqual(0);
        expect(end).toBeGreaterThan(start);
        expect(end).toBeLessThanOrEqual(text!.length);
        expect(tajweed.rules[ruleIndex]).toBeDefined();
      }
    }
    expect(count).toBe(tajweed.meta.verifiedSpans);
  });

  it("render segmen mengembalikan teks ayat persis", () => {
    for (const key of ["1:1", "1:2", "1:7", "2:255", "36:1", "114:6"]) {
      const text = verseText.get(key)!;
      const segments = applyTajweedSpans(
        text,
        tajweed.verses[key] ?? [],
        tajweed.rules,
      );
      expect(segments.map((segment) => segment.text).join("")).toBe(text);
    }
  });

  it("span tumpang tindih dimenangkan yang mulai paling akhir", () => {
    const segments = applyTajweedSpans(
      "abcdef",
      [
        [0, 4, 0],
        [2, 6, 1],
      ],
      ["ghunnah", "ikhfa"],
    );
    expect(segments).toEqual([
      { text: "ab", rule: "ghunnah" },
      { text: "cdef", rule: "ikhfa" },
    ]);
  });

  it("span tidak sah dibuang, teks tetap utuh", () => {
    const segments = applyTajweedSpans(
      "abc",
      [
        [-1, 2, 0],
        [2, 9, 0],
        [0, 2, 99],
      ],
      ["ghunnah"],
    );
    expect(segments).toEqual([{ text: "abc", rule: null }]);
  });

  it("legenda mengikuti hukum yang benar-benar muncul", () => {
    const legend = buildLegend(
      [
        [
          [0, 1, 0],
          [2, 3, 1],
          [4, 5, 0],
        ],
      ],
      ["ghunnah", "hukum_baru"],
    );
    expect(legend.map((entry) => entry.rule)).toEqual([
      "ghunnah",
      "hukum_baru",
    ]);
    expect(legend[0].name).toBe("Ghunnah");
    expect(legend[1].name).toBe("hukum_baru");
  });
});

describe("warna waqaf pedoman LPMQ", () => {
  it("memetakan enam tanda waqaf ke kelompok pedoman", () => {
    const cases: [string, string][] = [
      ["\u06d8", "waqf_lazim"],
      ["\u06d7", "waqf_aula"],
      ["\u06db", "waqf_muanaqah"],
      ["\u06da", "waqf_jaiz"],
      ["\u06d6", "waqf_washlu_aula"],
      ["\u06d9", "waqf_la_waqfa"],
    ];
    for (const [mark, rule] of cases) {
      expect(findWaqfSpans(`x${mark}y`)).toEqual([
        { start: 1, end: 2, rule },
      ]);
    }
    // Saktah, sajdah, rubu hizb bukan kelompok waqaf pedoman.
    expect(findWaqfSpans("\u06dc\u06e9\u06de")).toEqual([]);
  });

  it("jumlah tanda waqaf di bundel per kelompok", () => {
    const counts = new Map<string, number>();
    for (const text of verseText.values()) {
      for (const span of findWaqfSpans(text)) {
        counts.set(span.rule, (counts.get(span.rule) ?? 0) + 1);
      }
    }
    expect(counts.get("waqf_lazim")).toBe(86);
    expect(counts.get("waqf_aula")).toBe(3645);
    expect(counts.get("waqf_muanaqah")).toBe(36);
    expect(counts.get("waqf_jaiz")).toBe(1538);
    expect(counts.get("waqf_washlu_aula")).toBe(502);
    expect(counts.get("waqf_la_waqfa")).toBe(1423);
  });
});

describe("warna izhar ekstra", () => {
  it("izhar halqi: nun sukun dan tanwin bertemu huruf tenggorokan", () => {
    // Al-Fatihah 1:7, nun sukun bertemu ain.
    expect(findIzharSpans(verseText.get("1:7")!)).toContainEqual(
      expect.objectContaining({ rule: "izhar_halqi" }),
    );
    // Al-Baqarah 2:7, tanwin bertemu ain.
    const spans = findIzharSpans(verseText.get("2:7")!);
    expect(spans.some((span) => span.rule === "izhar_halqi")).toBe(true);
  });

  it("mim sukun bukan izhar halqi", () => {
    // Al-Fatihah 1:2, mim sukun bertemu dal itu izhar syafawi,
    // ditandai findAdditionalTajweedSpans, bukan di sini.
    expect(findIzharSpans(verseText.get("1:2")!)).toEqual([]);
  });

  it("bukan izhar: ikhfa, ikhfa syafawi, dan idgham mimi tidak ditandai", () => {
    // Nun sukun bertemu qaf itu ikhfa, mim sukun bertemu ba itu
    // ikhfa syafawi, mim sukun bertemu mim itu idgham mimi.
    expect(findIzharSpans("\u0645\u0650\u0646\u0652 \u0642\u064e\u0628\u0652\u0644\u0650")).toEqual([]);
    expect(
      findIzharSpans("\u0639\u064e\u0644\u064e\u064a\u0652\u0647\u0650\u0645\u0652 \u0628\u0650"),
    ).toEqual([]);
    expect(
      findIzharSpans("\u0644\u064e\u0647\u064f\u0645\u0652 \u0645\u064e\u0627"),
    ).toEqual([]);
  });

  it("span izhar tidak tumpang tindih span cpfair dan jumlahnya tercatat", () => {
    let halqi = 0;
    for (const [key, text] of verseText) {
      const existing = (tajweed.verses[key] ?? []).map(([start, end]) => ({
        start,
        end,
      }));
      for (const span of findIzharSpans(text, existing)) {
        expect(span.rule).toBe("izhar_halqi");
        halqi++;
        for (const other of existing) {
          expect(span.start >= other.end || other.start >= span.end).toBe(true);
        }
        // Render segmen gabungan tidak mengubah teks ayat.
        const joined = applyColorSpans(text, [span])
          .map((segment) => segment.text)
          .join("");
        expect(joined).toBe(text);
      }
    }
    expect(halqi).toBe(2471);
  });
});


describe("alif kecil tegak U+0670", () => {
  it("diwarnai mad asli kecuali yang sudah tercakup span cpfair", () => {
    // Al-Fatihah 1:1, alif kecil tegak di ar-Rahman.
    const spans = findSuperscriptAlefSpans(verseText.get("1:1")!);
    expect(spans.length).toBeGreaterThan(0);
    expect(spans.every((span) => span.rule === "madd_2")).toBe(true);
    let added = 0;
    for (const [key, text] of verseText) {
      const existing = (tajweed.verses[key] ?? []).map(([start, end]) => ({
        start,
        end,
      }));
      for (const span of findSuperscriptAlefSpans(text, existing)) {
        added++;
        expect(text[span.start]).toBe("\u0670");
        for (const other of existing) {
          expect(span.start >= other.end || other.start >= span.end).toBe(true);
        }
      }
    }
    expect(added).toBe(6757);
  });
});


describe("tanda maddah, mad kecil, dan tanda ruku", () => {
  it("jumlah per tanda sesuai sisa yang belum tercakup cpfair", () => {
    const byChar = new Map<string, number>();
    const byRule = new Map<string, number>();
    for (const [key, text] of verseText) {
      const existing = (tajweed.verses[key] ?? []).map(([start, end]) => ({
        start,
        end,
      }));
      for (const span of findExtraMarkSpans(text, existing)) {
        const char = text[span.start];
        byChar.set(char, (byChar.get(char) ?? 0) + 1);
        byRule.set(span.rule, (byRule.get(span.rule) ?? 0) + 1);
        expect(span.end).toBe(span.start + 1);
      }
    }
    // Maddah U+0653 sisa 276, maddah kecil U+06E4 sisa 84.
    expect(byChar.get("\u0653")).toBe(276);
    expect(byChar.get("\u06e4")).toBe(84);
    expect(byRule.get("maddah_mark")).toBe(360);
    // Dammah terbalik U+0657 sisa 24, alif kecil bawah U+0656 sisa 5,
    // keduanya mad dua harakat.
    expect(byChar.get("\u0657")).toBe(24);
    expect(byChar.get("\u0656")).toBe(5);
    expect(byRule.get("madd_2")).toBe(29);
    // Ain kecil U+08D6 tanda akhir ruku, bukan iqlab: 562, di akhir
    // ayat, tidak berkorelasi dengan span iqlab cpfair.
    expect(byChar.get("\u08d6")).toBe(562);
    expect(byRule.get("ruku_mark")).toBe(562);
  });

  it("nol tumpang tindih tanda ekstra dengan span yang sudah ada", () => {
    for (const [key, text] of verseText) {
      const existing = (tajweed.verses[key] ?? []).map(([start, end]) => ({
        start,
        end,
      }));
      const others = [
        ...existing,
        ...findWaqfSpans(text),
        ...findIzharSpans(text, existing),
        ...findSuperscriptAlefSpans(text, existing),
      ];
      const extra = findExtraMarkSpans(text, existing);
      for (const span of extra) {
        for (const other of others) {
          expect(
            span.start >= other.end || other.start >= span.end,
            `${key} tanda ekstra tumpang tindih`,
          ).toBe(true);
        }
      }
      const joined = applyColorSpans(text, extra)
        .map((segment) => segment.text)
        .join("");
      expect(joined).toBe(text);
    }
  });
});

describe("hukum tajwid tambahan dari teks bundel", () => {
  const existingOf = (key: string) =>
    (tajweed.verses[key] ?? []).map(([start, end, ruleIndex]) => ({
      start,
      end,
      rule: tajweed.rules[ruleIndex],
    }));
  const rulesOf = (key: string) =>
    findAdditionalTajweedSpans(verseText.get(key)!, existingOf(key)).map(
      (span) => span.rule,
    );

  it("contoh ayat nyata untuk tiap hukum baru", () => {
    expect(rulesOf("1:7")).toContain("izhar_syafawi");
    expect(rulesOf("2:16")).toContain("idghaam_mutamatsilayn");
    expect(rulesOf("1:2")).toContain("lam_qamariyyah");
    expect(rulesOf("2:8")).toContain("madd_badal");
    expect(rulesOf("4:1")).toContain("madd_iwadh");
    expect(rulesOf("106:1")).toContain("madd_lin");
    expect(rulesOf("2:22")).toContain("madd_shilah_qashirah");
    expect(rulesOf("2:26")).toContain("madd_shilah_thawilah");
    expect(rulesOf("2:61")).toContain("madd_tamkin");
    expect(rulesOf("1:1")).toContain("ra_tafkhim");
    expect(rulesOf("1:7")).toContain("ra_tarqiq");
    expect(rulesOf("2:7")).toContain("lam_jalalah_tafkhim");
    expect(rulesOf("1:1")).toContain("lam_jalalah_tarqiq");
  });

  it("jumlah tiap hukum di seluruh bundel tercatat", () => {
    const counts = new Map<string, number>();
    for (const [key, text] of verseText) {
      for (const span of findAdditionalTajweedSpans(text, existingOf(key))) {
        counts.set(span.rule, (counts.get(span.rule) ?? 0) + 1);
        expect(span.start).toBeGreaterThanOrEqual(0);
        expect(span.end).toBeLessThanOrEqual(text.length);
      }
      const joined = applyColorSpans(
        text,
        findAdditionalTajweedSpans(text, existingOf(key)),
      )
        .map((segment) => segment.text)
        .join("");
      expect(joined).toBe(text);
    }
    expect(Object.fromEntries(counts)).toEqual({
      izhar_syafawi: 6160,
      idghaam_mutamatsilayn: 124,
      lam_qamariyyah: 4075,
      madd_badal: 1750,
      madd_iwadh: 1118,
      madd_lin: 68,
      madd_shilah_qashirah: 1936,
      madd_shilah_thawilah: 243,
      madd_tamkin: 22,
      ra_tafkhim: 9620,
      ra_tarqiq: 2782,
      lam_jalalah_tafkhim: 1992,
      lam_jalalah_tarqiq: 712,
    });
  });

  it("hukum khusus menang atas warna umum di tempat sama", () => {
    const segments = applyColorSpans("abcd", [
      { start: 0, end: 4, rule: "madd_2" },
      { start: 1, end: 3, rule: "madd_badal", priority: 2 },
    ]);
    expect(segments).toEqual([
      { text: "a", rule: "madd_2" },
      { text: "bc", rule: "madd_badal" },
      { text: "d", rule: "madd_2" },
    ]);
  });
});

describe("legenda tajwid", () => {
  it("hukum baru masuk legenda, tanpa entri mim mati", () => {
    const names = Object.values(TAJWEED_RULE_INFO).map((info) => info.name);
    expect(names).not.toContain("Mim mati");
    for (const name of [
      "Izhar syafawi",
      "Idgham mutamatsilain",
      "Alif lam qamariyah",
      "Mad badal",
      "Mad iwadh",
      "Mad lin",
      "Mad shilah qashirah",
      "Mad shilah thawilah",
      "Mad tamkin",
      "Ra tafkhim",
      "Ra tarqiq",
      "Lam jalalah tafkhim",
      "Lam jalalah tarqiq",
      "Idgham mimi",
      "Ikhfa syafawi",
    ]) {
      expect(names).toContain(name);
    }
    expect(IZHAR_NOTE).toBe(
      "Warna tanda berhenti mengikuti pedoman tajwid warna LPMQ.",
    );
  });
});
