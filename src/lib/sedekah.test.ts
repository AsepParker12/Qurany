import { describe, expect, it } from "vitest";
import { SEDEKAH_ITEMS } from "./sedekah";

describe("daftar Bersedekah", () => {
  it("urutannya Baznas sampai Jajan Admin", () => {
    expect(SEDEKAH_ITEMS.map((item) => item.name)).toEqual([
      "Baznas",
      "Kitabisa",
      "Dompet Dhuafa",
      "Rumah Yatim",
      "Lazismu",
      "Jajan Admin",
    ]);
  });

  it("link lembaga domain resminya", () => {
    const urls = Object.fromEntries(
      SEDEKAH_ITEMS.map((item) => [item.id, item.url]),
    );
    expect(urls).toEqual({
      baznas: "https://baznas.go.id/infak",
      kitabisa: "https://www.kitabisa.com/",
      "dompet-dhuafa": "https://digital.dompetdhuafa.org/",
      "rumah-yatim": "https://www.rumahyatim.org/",
      lazismu: "https://donasi.lazismu.org/explore",
      "jajan-admin": null,
    });
    for (const item of SEDEKAH_ITEMS) {
      if (item.url) expect(item.url.startsWith("https://")).toBe(true);
    }
  });

  it("Jajan Admin kosong, belum ada link Saweria", () => {
    const jajan = SEDEKAH_ITEMS.find((item) => item.id === "jajan-admin");
    expect(jajan?.url).toBeNull();
    expect(jajan?.logo).toBe("/assets/logo.png");
  });

  it("logo lembaga tertanam offline sebagai data URI", () => {
    for (const item of SEDEKAH_ITEMS) {
      if (item.id === "jajan-admin") continue;
      expect(item.logo.startsWith("data:image/png;base64,")).toBe(true);
      expect(item.logo.length).toBeGreaterThan(1000);
    }
  });
});
