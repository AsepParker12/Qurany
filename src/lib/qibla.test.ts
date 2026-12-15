import { describe, expect, it } from "vitest";
import {
  compassSupportLabel,
  northTurnLabel,
  directionLabel,
  distanceToKaabaKm,
  qiblaBearing,
  relativeAngle,
  smoothHeading,
  turnLabel,
} from "./qibla";

describe("qiblaBearing", () => {
  it("dari Binjai menghadap barat laut sekitar 293 derajat", () => {
    // Binjai, Sumatera Utara.
    const bearing = qiblaBearing(3.6, 98.48);
    expect(bearing).toBeGreaterThan(292);
    expect(bearing).toBeLessThan(294);
    expect(directionLabel(bearing)).toBe("Barat Laut");
  });

  it("dari Jakarta sekitar 295 derajat", () => {
    const bearing = qiblaBearing(-6.2, 106.85);
    expect(bearing).toBeGreaterThan(294);
    expect(bearing).toBeLessThan(296);
  });

  it("dari sebelah timur Ka'bah menghadap barat", () => {
    const bearing = qiblaBearing(21.422487, 50);
    expect(bearing).toBeGreaterThan(265);
    expect(bearing).toBeLessThan(275);
  });

  it("jarak Binjai ke Ka'bah sekitar 6.600 km", () => {
    const distance = distanceToKaabaKm(3.6, 98.48);
    expect(distance).toBeGreaterThan(6500);
    expect(distance).toBeLessThan(6800);
  });
});

describe("sudut relatif dan penghalus", () => {
  it("selisih terpendek melewati 0 derajat", () => {
    expect(relativeAngle(10, 350)).toBe(20);
    expect(relativeAngle(350, 10)).toBe(-20);
  });

  it("penghalus tidak berputar jauh saat melewati utara", () => {
    const smoothed = smoothHeading(359, 1, 0.5);
    expect(smoothed).toBeCloseTo(0, 5);
  });

  it("label belok kiri kanan dan sudah menghadap", () => {
    expect(turnLabel(293, 290)).toBe("Sudah menghadap kiblat");
    expect(turnLabel(293, 260)).toBe("Putar ke Kanan 33°");
    expect(turnLabel(293, 320)).toBe("Putar ke Kiri 27°");
  });
});

describe("keterangan dukungan kompas", () => {
  it("HP tanpa sensor kompas ditulis singkat, sudut tetap tampil", () => {
    expect(compassSupportLabel("unsupported")).toBe(
      "HP ini tidak mendukung kompas. Sudut kiblat tetap tampil di atas.",
    );
  });

  it("petunjuk dari utara untuk HP tanpa kompas", () => {
    expect(northTurnLabel(293)).toBe("Dari utara putar ke kiri 67°");
    expect(northTurnLabel(45)).toBe("Dari utara putar ke kanan 45°");
    expect(northTurnLabel(2)).toBe("Dari utara lurus ke kiblat");
  });

  it("HP yang mendukung ditulis kompas aktif", () => {
    expect(compassSupportLabel("live")).toBe("Kompas aktif.");
  });
});
