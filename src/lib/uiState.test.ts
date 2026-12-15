import { describe, expect, it } from "vitest";
import {
  createInitialUiState,
  DEFAULT_UI_STATE,
  updateUiState,
} from "./uiState";

describe("posisi aplikasi selama proses hidup", () => {
  it("proses baru selalu mulai dari Beranda", () => {
    expect(createInitialUiState()).toEqual({
      tab: "home",
      listMode: "surah",
      reader: null,
    });
    expect(createInitialUiState()).not.toBe(DEFAULT_UI_STATE);
  });

  it("posisi berubah di memori selama proses yang sama", () => {
    const moved = updateUiState(createInitialUiState(), {
      tab: "quran",
      listMode: "bookmark",
      reader: { chapter: 2, verse: 255 },
    });
    expect(moved).toEqual({
      tab: "quran",
      listMode: "bookmark",
      reader: { chapter: 2, verse: 255 },
    });
  });

  it("patch yang sama mengembalikan state yang sama, tanpa render berantai", () => {
    const state = updateUiState(createInitialUiState(), { tab: "quran" });
    expect(updateUiState(state, { tab: "quran" })).toBe(state);
  });
});
