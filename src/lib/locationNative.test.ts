import { describe, expect, it } from "vitest";
import { locationErrorMessage } from "./locationNative";

describe("locationErrorMessage", () => {
  it("izin ditolak pesannya jelas dan singkat", () => {
    expect(locationErrorMessage("PERMISSION_DENIED")).toContain(
      "Izin lokasi ditolak",
    );
  });

  it("lokasi HP mati pesannya jelas", () => {
    expect(locationErrorMessage("LOCATION_OFF")).toContain("Lokasi HP mati");
  });

  it("kode lain atau kosong jadi pesan umum", () => {
    expect(locationErrorMessage("TIMEOUT")).toContain("tidak terbaca");
    expect(locationErrorMessage(undefined)).toContain("tidak terbaca");
  });
});
