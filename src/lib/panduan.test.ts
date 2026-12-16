import { describe, expect, it } from "vitest";
import {
  BACAAN_SHALAT,
  PANDUAN_CATEGORIES,
  PANDUAN_GUIDES,
  filterPanduan,
} from "./panduan";

describe("data Panduan Shalat", () => {
  it("kategori dan urutan kotak sesuai screenshot Yaff", () => {
    expect(PANDUAN_CATEGORIES).toEqual([
      "Dasar & Wudhu",
      "Shalat Fardhu",
      "Shalat Sunnah",
      "Jamak & Qashar",
    ]);
    const titles = (category: string) =>
      PANDUAN_GUIDES.filter((g) => g.category === category).map((g) => g.title);
    expect(titles("Dasar & Wudhu")).toEqual(["Panduan Wudhu", "Bacaan Shalat"]);
    expect(titles("Shalat Fardhu")).toEqual([
      "Shalat Subuh",
      "Shalat Dzuhur",
      "Shalat Ashar",
      "Shalat Maghrib",
      "Shalat Isya",
      "Shalat Jum'at",
    ]);
    expect(titles("Shalat Sunnah")).toEqual([
      "Shalat Dhuha",
      "Shalat Tahajud",
      "Shalat Tarawih",
      "Shalat Witir",
      "Shalat Idul Fitri",
      "Shalat Idul Adha",
      "Shalat Gerhana Matahari (Kusuf)",
      "Shalat Gerhana Bulan (Khusuf)",
      "Shalat Jenazah Laki-laki",
      "Shalat Jenazah Perempuan",
      "Shalat Tahiyatul Masjid",
      "Shalat Qabliyah Subuh",
      "Shalat Qabliyah Dzuhur",
      "Shalat Ba'diyah Dzuhur",
      "Shalat Qabliyah Ashar",
      "Shalat Ba'diyah Maghrib",
      "Shalat Qabliyah Isya",
      "Shalat Ba'diyah Isya",
      "Shalat Hajat",
      "Shalat Taubat",
      "Shalat Istikharah",
    ]);
    expect(titles("Jamak & Qashar")).toEqual([
      "Shalat Jamak Taqdim (Zuhur dan Ashar)",
      "Shalat Jamak Takhir (Zuhur dan Ashar)",
      "Shalat Jamak Taqdim (Maghrib dan Isya)",
      "Shalat Jamak Takhir (Maghrib dan Isya)",
      "Shalat Qashar",
      "Shalat Jamak Qashar",
    ]);
  });

  it("id unik dan tiap panduan lengkap isinya", () => {
    const ids = PANDUAN_GUIDES.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const guide of PANDUAN_GUIDES) {
      expect(guide.rakaat.length).toBeGreaterThan(0);
      expect(guide.waktu.length).toBeGreaterThan(0);
      expect(guide.steps.length).toBeGreaterThan(2);
      expect(guide.closing.length).toBeGreaterThan(0);
      expect(guide.sources.length).toBeGreaterThan(0);
    }
  });

  it("niat Arab latin arti ada di semua shalat", () => {
    for (const guide of PANDUAN_GUIDES) {
      if (guide.category === "Jamak & Qashar" || guide.id === "bacaan-shalat") continue;
      expect(guide.niat?.arabic, guide.id).toBeTruthy();
      expect(guide.niat?.latin, guide.id).toBeTruthy();
      expect(guide.niat?.meaning, guide.id).toBeTruthy();
    }
  });

  it("bacaan shalat lengkap dari takbir sampai salam", () => {
    expect(BACAAN_SHALAT.map((r) => r.title)).toEqual([
      "Takbiratul ihram",
      "Doa iftitah",
      "Al-Fatihah dan surah pendek",
      "Ruku",
      "Iktidal",
      "Sujud",
      "Duduk antara dua sujud",
      "Tahiyat awal",
      "Tahiyat akhir dan shalawat",
      "Doa sebelum salam",
      "Salam",
    ]);
    for (const reading of BACAAN_SHALAT) {
      if (reading.title === "Al-Fatihah dan surah pendek") continue;
      expect(reading.arabic, reading.title).toBeTruthy();
      expect(reading.latin, reading.title).toBeTruthy();
      expect(reading.meaning, reading.title).toBeTruthy();
    }
  });

  it("jenazah empat takbir dan niatnya dibedakan", () => {
    const laki = PANDUAN_GUIDES.find((g) => g.id === "jenazah-laki-laki");
    const perempuan = PANDUAN_GUIDES.find(
      (g) => g.id === "jenazah-perempuan",
    );
    expect(laki?.niat?.latin).toContain("hadzal mayyiti");
    expect(perempuan?.niat?.latin).toContain("hadzihil mayyitati");
    expect(laki?.steps.join(" ")).toContain("tanpa ruku");
    expect(laki?.readings?.map((r) => r.title)).toEqual([
      "Sesudah takbir kedua: shalawat",
      "Sesudah takbir ketiga: doa untuk jenazah",
      "Sesudah takbir keempat: doa penutup",
    ]);
    expect(perempuan?.readings?.[1].latin).toContain("laha");
  });

  it("idul takbir tambahan tujuh dan lima, gerhana dua ruku", () => {
    const idul = PANDUAN_GUIDES.find((g) => g.id === "idul-fitri");
    expect(idul?.steps.join(" ")).toContain("tujuh kali");
    expect(idul?.steps.join(" ")).toContain("lima kali");
    const gerhana = PANDUAN_GUIDES.find((g) => g.id === "gerhana-bulan");
    expect(gerhana?.rakaat).toContain("2 ruku tiap rakaat");
    expect(gerhana?.steps.join(" ")).toContain("Ruku kedua");
  });

  it("jamak qashar syarat dan batasnya jelas", () => {
    const taqdim = PANDUAN_GUIDES.find(
      (g) => g.id === "jamak-taqdim-zuhur-ashar",
    );
    expect(taqdim?.steps.join(" ")).toContain("Niat jamak");
    expect(taqdim?.steps.join(" ")).toContain("tidak diselingi");
    const qashar = PANDUAN_GUIDES.find((g) => g.id === "qashar");
    expect(qashar?.steps.join(" ")).toContain(
      "Maghrib tetap tiga rakaat dan Subuh tetap dua rakaat, tidak diqashar",
    );
  });

  it("pencarian menyaring kotak", () => {
    expect(filterPanduan("").length).toBe(PANDUAN_GUIDES.length);
    expect(filterPanduan("jenazah").map((g) => g.id)).toEqual([
      "jenazah-laki-laki",
      "jenazah-perempuan",
    ]);
    expect(filterPanduan("qashar").length).toBeGreaterThan(1);
    expect(filterPanduan("tidakada")).toEqual([]);
  });
});
