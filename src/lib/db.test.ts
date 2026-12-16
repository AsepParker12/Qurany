import { describe, expect, it } from "vitest";
import { BUNDLE_MARKER, bundleSeedNeeded } from "./db";

describe("bundleSeedNeeded pemulihan data lokal", () => {
  const lengkap = { chapters: 114, verses: 6236, juz: 30 };

  it("penanda ada dan isi lengkap, seed tidak jalan lagi", () => {
    expect(bundleSeedNeeded(BUNDLE_MARKER, lengkap)).toBe(false);
  });

  it("penanda belum ada, seed jalan", () => {
    expect(bundleSeedNeeded(null, lengkap)).toBe(true);
    expect(bundleSeedNeeded(undefined, { chapters: 0, verses: 0, juz: 0 })).toBe(true);
    expect(bundleSeedNeeded("penanda-lama", lengkap)).toBe(true);
  });

  it("penanda ada tapi isi kepotong atau rusak, seed pemulihan jalan", () => {
    expect(
      bundleSeedNeeded(BUNDLE_MARKER, { chapters: 114, verses: 100, juz: 30 }),
    ).toBe(true);
    expect(
      bundleSeedNeeded(BUNDLE_MARKER, { chapters: 0, verses: 0, juz: 0 }),
    ).toBe(true);
    expect(
      bundleSeedNeeded(BUNDLE_MARKER, { chapters: 114, verses: 6236, juz: 12 }),
    ).toBe(true);
  });
});
