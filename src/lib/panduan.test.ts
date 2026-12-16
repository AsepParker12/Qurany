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

  const teks = (id: string) =>
    JSON.stringify(PANDUAN_GUIDES.find((g) => g.id === id));
  const bagian = (id: string, title: string) =>
    PANDUAN_GUIDES.find((g) => g.id === id)?.sections.find(
      (s) => s.title === title,
    );

  it("id unik, isi singkat, sumber kecil tanpa link", () => {
    const ids = PANDUAN_GUIDES.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(PANDUAN_GUIDES.length).toBe(35);
    for (const guide of PANDUAN_GUIDES) {
      expect(guide.sections.length, guide.id).toBeLessThanOrEqual(3);
      expect(guide.source.length, guide.id).toBeGreaterThan(0);
      expect(guide.source.length, guide.id).toBeLessThan(30);
      expect(JSON.stringify(guide), guide.id).not.toContain("http");
      expect(JSON.stringify(guide), guide.id).not.toContain(".or.id");
      expect(JSON.stringify(guide), guide.id).not.toContain(".com");
      const tata = guide.sections.find((s) => s.title === "Tata Cara");
      if (tata) {
        expect(tata.bullets?.length, guide.id).toBeGreaterThanOrEqual(3);
        expect(tata.bullets?.length, guide.id).toBeLessThanOrEqual(6);
      }
    }
  });

  it("niat Arab latin arti ada di semua shalat", () => {
    for (const guide of PANDUAN_GUIDES) {
      if (guide.id === "bacaan-shalat") continue;
      const niatSection = guide.sections.find((s) =>
        s.title.startsWith("Niat"),
      );
      expect(niatSection, guide.id).toBeTruthy();
      for (const reading of niatSection?.readings ?? []) {
        expect(reading.arabic, guide.id).toBeTruthy();
        expect(reading.latin, guide.id).toBeTruthy();
        expect(reading.meaning, guide.id).toBeTruthy();
      }
    }
  });

  it("wudhu delapan langkah bernomor singkat", () => {
    const langkah = bagian("wudhu", "Langkah Berwudhu");
    expect(langkah?.steps?.length).toBe(8);
    expect(langkah?.steps?.[0].detail).toContain("3 kali");
    expect(langkah?.steps?.[4].detail).toContain("Kanan lalu kiri");
    expect(teks("wudhu")).toContain("Nawaitul wudhuu'a");
    expect(teks("wudhu")).toContain("mutathahhirin");
    expect(PANDUAN_GUIDES.find((g) => g.id === "wudhu")?.sections.map((s) => s.title)).toEqual([
      "Niat Berwudhu",
      "Langkah Berwudhu",
      "Doa Setelah Berwudhu",
    ]);
  });

  it("bacaan shalat lengkap dari takbir sampai salam", () => {
    expect(BACAAN_SHALAT.map((r) => r.title)).toEqual([
      "Takbiratul ihram",
      "Doa iftitah",
      "Ta'awudz",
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
    expect(teks("jenazah-laki-laki")).toContain("hadzal mayyiti");
    expect(teks("jenazah-perempuan")).toContain("hadzihil mayyitati");
    expect(teks("jenazah-laki-laki")).toContain("tanpa ruku");
    expect(teks("jenazah-laki-laki")).toContain("Takbir keempat");
    expect(teks("jenazah-perempuan")).toContain("Allahummaghfir laha");
  });

  it("idul takbir tambahan tujuh dan lima, gerhana dua ruku", () => {
    expect(teks("idul-fitri")).toContain("tujuh kali");
    expect(teks("idul-fitri")).toContain("lima kali");
    expect(teks("gerhana-bulan")).toContain("ruku kedua");
    // Bacaan di antara takbir ada, catatan tanpa azan iqamah tidak.
    expect(teks("idul-fitri")).toContain("Subhanallah, walhamdulillah");
    expect(teks("idul-adha")).toContain("Subhanallah, walhamdulillah");
    expect(teks("idul-fitri")).not.toContain("Tanpa adzan");
    expect(teks("idul-adha")).not.toContain("Tanpa adzan");
  });

  it("catatan berlebih tidak ada di semua panduan", () => {
    for (const guide of PANDUAN_GUIDES) {
      expect(JSON.stringify(guide), guide.id).not.toContain("menu Al-Qur'an");
      expect(JSON.stringify(guide), guide.id).not.toContain(
        "Saat iktidal, mengangkat kedua tangan",
      );
    }
  });

  it("dhuha tidak dikunci dua rakaat", () => {
    expect(teks("dhuha")).toContain("Minimal 2 rakaat");
    expect(teks("dhuha")).toContain("sampai 12 rakaat");
    expect(teks("dhuha")).toContain("Salam tiap 2 rakaat");
  });

  it("tarawih salam tiap dua dan tiap empat rakaat", () => {
    expect(teks("tarawih")).toContain("Salam tiap 2 rakaat");
    expect(teks("tarawih")).toContain("Salam tiap 4 rakaat");
    expect(teks("tarawih")).toContain("8 atau 20 rakaat");
    expect(teks("tarawih")).toContain("Niat empat rakaat");
  });

  it("witir nyambung satu rakaat atau dua lalu satu", () => {
    expect(teks("witir")).toContain("Pilihan 1 rakaat");
    expect(teks("witir")).toContain("Pilihan 3 rakaat, dua dulu");
    expect(teks("witir")).toContain("Niat dua rakaat");
    expect(teks("witir")).toContain("Niat satu rakaat");
    expect(teks("witir")).toContain("sunnatal witri rak'atan");
  });

  it("jamak qashar niat kedua shalat dan syaratnya", () => {
    expect(teks("jamak-taqdim-zuhur-ashar")).toContain(
      "majmuu'an bil 'ashri jam'a taqdiimin",
    );
    expect(teks("jamak-taqdim-zuhur-ashar")).toContain(
      "majmuu'an bizh zhuhri jam'a taqdiimin",
    );
    expect(teks("jamak-takhir-maghrib-isya")).toContain("ta'khiirin");
    expect(teks("qashar")).toContain("Maghrib tetap tiga rakaat");
    expect(teks("jamak-qashar")).toContain("rak'ataini qashran");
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
