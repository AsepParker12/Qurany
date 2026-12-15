import { describe, expect, it } from "vitest";
import { parseUiState } from "./uiState";

describe("posisi terakhir aplikasi", () => {
  it("memulihkan tab, mode daftar, dan ayat pembaca", () => {
    expect(
      parseUiState(
        JSON.stringify({
          tab: "quran",
          listMode: "bookmark",
          reader: { chapter: 2, verse: 255 },
        }),
      ),
    ).toEqual({
      tab: "quran",
      listMode: "bookmark",
      reader: { chapter: 2, verse: 255 },
    });
  });

  it("pemasangan baru tanpa posisi tersimpan mulai dari Beranda", () => {
    expect(parseUiState(null)).toEqual({
      tab: "home",
      listMode: "surah",
      reader: null,
    });
  });

  it("data rusak atau di luar rentang kembali ke bawaan aman", () => {
    expect(parseUiState("bukan json").tab).toBe("home");
    expect(
      parseUiState(
        JSON.stringify({ tab: "quran", reader: { chapter: 999, verse: 1 } }),
      ).reader,
    ).toBeNull();
  });
});
