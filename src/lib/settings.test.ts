import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, formatDateID, greetingForHour, resolveTheme } from "./settings";

describe("resolveTheme", () => {
  it("mengikuti sistem saat mode system", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });

  it("mode eksplisit mengalahkan sistem", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });
});

describe("greetingForHour", () => {
  it("memilih salam sesuai waktu", () => {
    expect(greetingForHour(6)).toBe("Selamat pagi");
    expect(greetingForHour(12)).toBe("Selamat siang");
    expect(greetingForHour(17)).toBe("Selamat sore");
    expect(greetingForHour(21)).toBe("Selamat malam");
    expect(greetingForHour(2)).toBe("Selamat malam");
  });
});

describe("formatDateID", () => {
  it("memformat tanggal Bahasa Indonesia", () => {
    const text = formatDateID(new Date(2026, 11, 14));
    expect(text).toContain("14");
    expect(text).toContain("Desember");
    expect(text).toContain("2026");
  });
});

describe("DEFAULT_SETTINGS", () => {
  it("tema bawaan terang, arti dan navigasi bawah tampil", () => {
    expect(DEFAULT_SETTINGS.theme).toBe("light");
    expect(DEFAULT_SETTINGS.showTranslation).toBe(true);
    expect(DEFAULT_SETTINGS.showBottomNav).toBe(true);
    // Qari bawaan Abdurrahman as-Sudais untuk pengguna baru. Pilihan yang
    // sudah tersimpan tidak diubah paksa oleh loadSettings.
    expect(DEFAULT_SETTINGS.reciterId).toBe("03");
    // Lokasi bawaan kosong: jadwal belum tampil sebelum pengguna
    // memilih lokasi saya atau mengisi wilayah manual.
    expect(DEFAULT_SETTINGS.prayerCity).toBe("");
    // Ukuran huruf bawaan pengguna baru pilihan Yaff. Pilihan lama
    // yang tersimpan dibaca apa adanya oleh loadSettings.
    expect(DEFAULT_SETTINGS.arabicFontSize).toBe(39);
    expect(DEFAULT_SETTINGS.translationFontSize).toBe(14);
  });
});
