import { Preferences } from "@capacitor/preferences";

// Posisi aplikasi hanya hidup di memori selama proses berjalan.
// Keluar tanpa menghapus dari recent apps: proses masih hidup, posisi
// tetap. Dihapus dari recent apps atau pemasangan baru: proses baru,
// selalu mulai dari Beranda. Posisi tidak pernah disimpan ke
// localStorage atau Preferences. Terakhir baca dan bookmark beda,
// itu tetap tersimpan di SQLite.
export interface UiState {
  tab: "home" | "quran" | "salat" | "settings";
  listMode: "surah" | "juz" | "halaman" | "bookmark";
  reader: {
    chapter: number;
    verse: number;
    mode?: "surah" | "juz" | "halaman";
    page?: number;
  } | null;
}

export const DEFAULT_UI_STATE: UiState = {
  tab: "home",
  listMode: "surah",
  reader: null,
};

export function createInitialUiState(): UiState {
  return { ...DEFAULT_UI_STATE, reader: null };
}

// Kembalikan state yang sama persis bila posisi tidak berubah, supaya
// pemanggil tidak memicu render ulang berantai.
export function updateUiState(prev: UiState, patch: Partial<UiState>): UiState {
  const next = { ...prev, ...patch };
  if (
    prev.tab === next.tab &&
    prev.listMode === next.listMode &&
    prev.reader?.chapter === next.reader?.chapter &&
    prev.reader?.verse === next.reader?.verse &&
    prev.reader?.mode === next.reader?.mode &&
    prev.reader?.page === next.reader?.page
  ) {
    return prev;
  }
  return next;
}

const LEGACY_KEY = "qurany.ui.v1";

// Bersihkan sisa posisi tersimpan dari versi lama supaya tidak ada lagi
// yang bisa memulihkan layar lama sesudah proses mati.
export function clearLegacyUiState(): void {
  try {
    window.localStorage.removeItem(LEGACY_KEY);
  } catch {
    // Abaikan, yang penting posisi tidak dibaca lagi.
  }
  void Preferences.remove({ key: LEGACY_KEY }).catch(() => undefined);
}
