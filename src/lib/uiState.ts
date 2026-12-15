import { Preferences } from "@capacitor/preferences";

// Posisi terakhir aplikasi, disimpan supaya dibuka lagi kembali ke layar
// yang sama walau proses dimatikan Android atau MIUI. localStorage
// dibaca sinkron saat aplikasi mulai, Preferences jadi salinan native.
export interface UiState {
  tab: "home" | "quran" | "salat" | "settings";
  listMode: "surah" | "juz" | "bookmark";
  reader: { chapter: number; verse: number } | null;
}

export const DEFAULT_UI_STATE: UiState = {
  tab: "home",
  listMode: "surah",
  reader: null,
};

const KEY = "qurany.ui.v1";

export function parseUiState(raw: string | null): UiState {
  if (!raw) return DEFAULT_UI_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<UiState>;
    const tab =
      parsed.tab === "quran" || parsed.tab === "salat" || parsed.tab === "settings"
        ? parsed.tab
        : "home";
    const listMode =
      parsed.listMode === "juz" || parsed.listMode === "bookmark"
        ? parsed.listMode
        : "surah";
    const chapter = Number(parsed.reader?.chapter);
    const verse = Number(parsed.reader?.verse);
    const reader =
      Number.isInteger(chapter) && chapter >= 1 && chapter <= 114 &&
      Number.isInteger(verse) && verse >= 1 && verse <= 286
        ? { chapter, verse }
        : null;
    return { tab, listMode, reader: tab === "quran" ? reader : reader };
  } catch {
    return DEFAULT_UI_STATE;
  }
}

// Pemasangan baru atau data kosong: tidak ada posisi tersimpan, selalu
// mulai dari Beranda. Posisi hanya dipulihkan kalau memang pernah
// disimpan di pemasangan yang sama.
export function loadUiStateSync(): UiState {
  try {
    return parseUiState(window.localStorage.getItem(KEY));
  } catch {
    return DEFAULT_UI_STATE;
  }
}

let lastSavedRaw = "";

export function saveUiState(state: UiState): void {
  const raw = JSON.stringify(state);
  if (raw === lastSavedRaw) return;
  lastSavedRaw = raw;
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // Penyimpanan penuh atau diblokir, Preferences tetap dicoba.
  }
  void Preferences.set({ key: KEY, value: raw }).catch(() => undefined);
}
