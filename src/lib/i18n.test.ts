import { describe, expect, it } from "vitest";
import englishJson from "../../public/data/translation-en.json";
import bundleJson from "../../public/data/quran-bundle.json";
import {
  resolveLanguage,
  SURAH_MEANING_EN,
  translateUiText,
} from "./i18n";
import { parseSettings } from "./settings";

describe("resolveLanguage", () => {
  it("bawaan mengikuti HP: Indonesia jadi Indonesia, bahasa lain jadi Inggris", () => {
    expect(resolveLanguage("system", "id-ID")).toBe("id");
    expect(resolveLanguage("system", "id")).toBe("id");
    expect(resolveLanguage("system", "en-US")).toBe("en");
    expect(resolveLanguage("system", "en-GB")).toBe("en");
    expect(resolveLanguage("system", "ms-MY")).toBe("en");
    expect(resolveLanguage("system", "ar-SA")).toBe("en");
    expect(resolveLanguage("system", "")).toBe("en");
    expect(resolveLanguage("system", null)).toBe("en");
  });

  it("pilihan manual mengalahkan bahasa HP", () => {
    expect(resolveLanguage("id", "en-US")).toBe("id");
    expect(resolveLanguage("en", "id-ID")).toBe("en");
  });

  it("pilihan bahasa tersimpan, nilai rusak kembali ikut HP", () => {
    expect(parseSettings(JSON.stringify({ language: "en" })).language).toBe("en");
    expect(parseSettings(JSON.stringify({ language: "id" })).language).toBe("id");
    expect(parseSettings(JSON.stringify({ language: "fr" })).language).toBe(
      "system",
    );
    expect(parseSettings("{}").language).toBe("system");
  });
});

describe("translateUiText", () => {
  it("menu dan jadwal salat jadi Inggris", () => {
    expect(translateUiText("Beranda")).toBe("Home");
    expect(translateUiText("Pengaturan")).toBe("Settings");
    expect(translateUiText("Jadwal Shalat")).toBe("Prayer Times");
    expect(translateUiText("Subuh")).toBe("Fajr");
    expect(translateUiText("Terbit")).toBe("Sunrise");
    expect(translateUiText("Zuhur")).toBe("Dhuhr");
    expect(translateUiText("2 jam 30 menit lagi")).toBe("in 2 h 30 min");
    expect(translateUiText("7 jam 48 menit lagi")).toBe("in 7 h 48 min");
    expect(translateUiText(", besok")).toBe(", tomorrow");
    expect(translateUiText("in 7 h 48 min, besok")).toBe(
      "in 7 h 48 min, tomorrow",
    );
    expect(translateUiText("Kamis, 17 Desember 2026")).toBe(
      "Thursday, 17 December 2026",
    );
  });

  it("pesan lokasi singkat mengarah ke ikon lokasi di atas dan ikon pin", () => {
    expect(
      translateUiText(
        "Izin lokasi ditolak. Ketuk ikon lokasi di atas, atau ikon pin untuk pilih wilayah.",
      ),
    ).toBe(
      "Location permission denied. Tap the location icon above, or the pin icon to choose your region.",
    );
    expect(translateUiText("Unduh aplikasi")).toBe("Download app");
    expect(translateUiText("Pilih wilayah dulu.")).toBe(
      "Choose your region first.",
    );
    expect(
      translateUiText(
        "Jadwal belum tampil. Ketuk ikon lokasi di atas, atau ikon pin untuk pilih wilayah.",
      ),
    ).toContain("location icon above");
  });

  it("nama surah dan teks yang tidak dikenal tidak diubah", () => {
    expect(translateUiText("Al-Baqarah")).toBe("Al-Baqarah");
    expect(SURAH_MEANING_EN).toHaveLength(114);
    expect(SURAH_MEANING_EN[0]).toBe("The Opener");
  });
});

describe("bundel arti Inggris", () => {
  const english = englishJson as unknown as {
    key: string;
    publisher: string;
    source: string;
    version: string;
    chapters: string[][];
  };
  const bundle = bundleJson as unknown as {
    chapters: { ayat: number }[];
  };

  it("Saheeh International QuranEnc, versi disebut", () => {
    expect(english.key).toBe("english_saheeh");
    expect(english.publisher).toBe("Noor International Center");
    expect(english.source).toBe("QuranEnc.com");
    expect(english.version).toBe("1.1.2");
  });

  it("114 surah, 6236 ayat, sejajar bundel Kemenag, tidak kosong", () => {
    expect(english.chapters).toHaveLength(114);
    let total = 0;
    english.chapters.forEach((verses, index) => {
      expect(verses).toHaveLength(bundle.chapters[index].ayat);
      for (const verse of verses) expect(verse.trim()).not.toBe("");
      total += verses.length;
    });
    expect(total).toBe(6236);
    expect(english.chapters[0][0]).toContain("In the name of Allāh");
  });
});
