import { describe, expect, it } from "vitest";
import { PANDUAN_CATEGORIES, PANDUAN_GUIDES } from "./panduan";
import { PANDUAN_EN, localizePanduan, panduanText } from "./panduan-en";

describe("Panduan Shalat bahasa Inggris", () => {
  it("semua 35 panduan, kategori, judul, arti, dan tata cara ada Inggrisnya", () => {
    expect(PANDUAN_GUIDES).toHaveLength(35);
    for (const category of PANDUAN_CATEGORIES) {
      expect(PANDUAN_EN[category], category).toBeTruthy();
    }
    for (const guide of PANDUAN_GUIDES) {
      expect(PANDUAN_EN[guide.title], guide.id).toBeTruthy();
      expect(PANDUAN_EN[guide.category], guide.id).toBeTruthy();
      for (const section of guide.sections) {
        expect(PANDUAN_EN[section.title], `${guide.id} ${section.title}`).toBeTruthy();
        for (const reading of section.readings ?? []) {
          expect(PANDUAN_EN[reading.title], `${guide.id} ${reading.title}`).toBeTruthy();
          if (reading.meaning) {
            expect(PANDUAN_EN[reading.meaning], guide.id).toBeTruthy();
            expect(PANDUAN_EN[reading.meaning]).not.toBe(reading.meaning);
          }
        }
        for (const step of [...(section.steps ?? []), ...(section.bullets ?? [])]) {
          expect(PANDUAN_EN[step.title], `${guide.id} ${step.title}`).toBeTruthy();
          if (step.detail) {
            expect(PANDUAN_EN[step.detail], guide.id).toBeTruthy();
            expect(PANDUAN_EN[step.detail]).not.toBe(step.detail);
          }
        }
      }
    }
  });

  it("Inggris mengganti judul dan arti, Arab dan latin tetap", () => {
    const wudhu = PANDUAN_GUIDES.find((g) => g.id === "wudhu")!;
    const en = localizePanduan(wudhu, "en");
    expect(en.title).toBe("Wudu Guide");
    expect(en.category).toBe("Basics & Wudu");
    const niat = en.sections[0].readings![0];
    expect(niat.arabic).toBe(wudhu.sections[0].readings![0].arabic);
    expect(niat.latin).toBe(wudhu.sections[0].readings![0].latin);
    expect(niat.meaning).toContain("I intend to perform wudu");
    expect(panduanText("Shalat Subuh", "en")).toBe("Fajr Prayer");
  });

  it("Indonesia persis data aslinya", () => {
    for (const guide of PANDUAN_GUIDES) {
      expect(localizePanduan(guide, "id")).toBe(guide);
    }
    expect(panduanText("Shalat Subuh", "id")).toBe("Shalat Subuh");
  });
});
