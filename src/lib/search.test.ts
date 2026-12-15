import { describe, expect, it } from "vitest";
import {
  buildSearchIndex,
  highlightSegments,
  normalizeForSearch,
  searchVerses,
} from "./search";

const index = buildSearchIndex([
  {
    n: 1,
    latin: "Al-Fatihah",
    verses: [
      [
        "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ",
        "Bismillāhir-raḥmānir-raḥīm(i). ",
        "Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang.",
      ],
      [
        "اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَۙ",
        "Al-ḥamdu lillāhi rabbil-‘ālamīn(a). ",
        "Segala puji bagi Allah, Tuhan semesta alam",
      ],
    ],
  },
  {
    n: 2,
    latin: "Al-Baqarah",
    verses: [
      [
        "الٓمٓ",
        "Alif lām mīm.",
        "Alif Lām Mīm.",
      ],
      [
        "ذٰلِكَ الْكِتٰبُ لَا رَيْبَۛ فِيْهِۛ هُدًى لِّلْمُتَّقِيْنَۙ",
        "Żālikal-kitābu lā raiba fīh(i), hudal lil-muttaqīn(a).",
        "Kitab (Al-Qur'an) ini tidak ada keraguan di dalamnya, petunjuk bagi orang-orang yang bertakwa,",
      ],
    ],
  },
]);

describe("normalizeForSearch", () => {
  it("membuang aksen latin dan harakat Arab", () => {
    expect(normalizeForSearch("Ar-Raḥmān")).toBe("ar-rahman");
    expect(normalizeForSearch("الرَّحْمٰنِ")).toBe("الرحمن");
    expect(normalizeForSearch("  Maha   Pengasih ")).toBe("maha pengasih");
  });
});

describe("searchVerses", () => {
  it("ketemu dari kata arti Indonesia", () => {
    const { total, results } = searchVerses(index, "pengasih");
    expect(total).toBe(1);
    expect(results[0].entry.chapter).toBe(1);
    expect(results[0].entry.verse).toBe(1);
    expect(results[0].matchedIn).toBe("translation");
  });

  it("ketemu dari latin tanpa aksen", () => {
    const { results } = searchVerses(index, "rahman");
    expect(results[0].entry.chapter).toBe(1);
    expect(results[0].matchedIn).toBe("latin");
  });

  it("ketemu dari Arab tanpa harakat", () => {
    const { results } = searchVerses(index, "الرحمن");
    expect(results[0].entry.chapter).toBe(1);
    expect(results[0].matchedIn).toBe("arabic");
  });

  it("frasa arti dan kata kosong atau tidak ketemu", () => {
    expect(searchVerses(index, "tidak ada keraguan").total).toBe(1);
    expect(searchVerses(index, "").total).toBe(0);
    expect(searchVerses(index, "a").total).toBe(0);
    expect(searchVerses(index, "xyzqq").total).toBe(0);
  });

  it("hasil dibatasi dan bisa dilanjutkan bertahap", () => {
    const first = searchVerses(index, "allah", 0, 1);
    const second = searchVerses(index, "allah", 1, 1);
    expect(first.total).toBeGreaterThan(1);
    expect(first.results).toHaveLength(1);
    expect(second.results).toHaveLength(1);
    expect(second.results[0].entry.verse).not.toBe(first.results[0].entry.verse);
  });
});

describe("highlightSegments", () => {
  it("menandai kata di arti apa adanya", () => {
    const segments = highlightSegments(
      "Dengan nama Allah Yang Maha Pengasih",
      "pengasih",
    );
    expect(segments.filter((s) => s.marked).map((s) => s.text)).toEqual([
      "Pengasih",
    ]);
    expect(segments.map((s) => s.text).join("")).toBe(
      "Dengan nama Allah Yang Maha Pengasih",
    );
  });

  it("menandai Arab berharakat dari kata tanpa harakat", () => {
    const text = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ";
    const segments = highlightSegments(text, "الرحمن");
    expect(segments.map((s) => s.text).join("")).toBe(text);
    const marked = segments.filter((s) => s.marked).map((s) => s.text);
    expect(marked).toHaveLength(1);
    expect(normalizeForSearch(marked[0])).toBe("الرحمن");
  });

  it("tidak cocok mengembalikan teks utuh tanpa tanda", () => {
    expect(highlightSegments("Segala puji", "xyz")).toEqual([
      { text: "Segala puji", marked: false },
    ]);
  });
});
