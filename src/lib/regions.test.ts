import { describe, expect, it } from "vitest";
import {
  filterCountries,
  filterRegions,
  parseRegionsData,
  regionsForCountry,
} from "./regions";

const data = parseRegionsData({
  countries: [
    ["SA", "Saudi Arabia", "Riyadh", 25, 45],
    ["ID", "Indonesia", "Jakarta", -5, 120],
    ["MY", "Malaysia", "Kuala Lumpur", 2.5, 112.5],
  ],
  regions: {
    SA: [
      ["Makkah Region", 21.6, 39.8, "region"],
      ["Riyadh Region", 24.6, 46.7, "region"],
    ],
    MY: [["Selangor", 3.3, 101.4, "state"]],
  },
});

describe("Pilih Negara lalu daerah", () => {
  it("nama negara bahasa Indonesia, cari Arab Saudi ketemu", () => {
    const found = filterCountries(data.countries, "arab");
    expect(found).toHaveLength(1);
    expect(found[0].iso2).toBe("SA");
    expect(found[0].nameId).toContain("Arab");
  });

  it("daerah mengikuti negara, Indonesia 38 provinsi ibu kota", () => {
    const saudi = data.countries.find((country) => country.iso2 === "SA")!;
    expect(regionsForCountry(data, saudi).map((region) => region.name)).toEqual(
      ["Makkah Region", "Riyadh Region"],
    );
    const indonesia = data.countries.find(
      (country) => country.iso2 === "ID",
    )!;
    const provinces = regionsForCountry(data, indonesia);
    expect(provinces).toHaveLength(38);
    expect(filterRegions(provinces, "medan")[0].name).toBe("Sumatera Utara");
  });
});
