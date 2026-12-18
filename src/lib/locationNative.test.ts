import { describe, expect, it } from "vitest";
import { locationErrorMessage } from "./locationNative";

describe("locationErrorMessage", () => {
  it("izin ditolak pesannya jelas dan singkat", () => {
    expect(locationErrorMessage("PERMISSION_DENIED")).toBe(
      "Izin lokasi ditolak. Ketuk ikon lokasi di atas, atau ikon pin untuk pilih wilayah.",
    );
  });

  it("lokasi HP mati pesannya jelas", () => {
    expect(locationErrorMessage("LOCATION_OFF")).toContain("Lokasi HP mati");
  });

  it("timeout dan provider mati menyebut sebabnya", () => {
    expect(locationErrorMessage("TIMEOUT")).toContain("30 detik");
    expect(locationErrorMessage("NO_PROVIDER")).toContain("Provider lokasi mati");
  });

  it("kode lain atau kosong jadi pesan umum", () => {
    expect(locationErrorMessage(undefined)).toContain("tidak terbaca");
    expect(locationErrorMessage(undefined)).toContain("ikon pin");
    expect(locationErrorMessage("TIMEOUT")).not.toContain("di bawah");
  });
});
