import { describe, expect, it } from "vitest";
import { formatDateID, greetingForHour, resolveTheme } from "./settings";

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
