import { describe, expect, it } from "vitest";
import { filterProvinces, PROVINCES } from "./provinces";

describe("Pilih Provinsi", () => {
  it("38 provinsi, cari nama atau ibu kota", () => {
    expect(PROVINCES).toHaveLength(38);
    expect(filterProvinces("aceh")[0].capital).toBe("Banda Aceh");
    expect(filterProvinces("medan")[0].name).toBe("Sumatera Utara");
    expect(filterProvinces("")).toHaveLength(38);
  });
});
