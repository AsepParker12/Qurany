import { describe, expect, it } from "vitest";
import { assetPath, normalizeBasePath } from "./assetPath";

describe("assetPath", () => {
  it("base akar untuk Android dan domain sendiri", () => {
    expect(normalizeBasePath(undefined)).toBe("/");
    expect(normalizeBasePath("/")).toBe("/");
    expect(assetPath("data/quran-bundle.json", "/")).toBe(
      "/data/quran-bundle.json",
    );
  });

  it("base subpath GitHub Pages", () => {
    expect(normalizeBasePath("/Qurany")).toBe("/Qurany/");
    expect(normalizeBasePath("Qurany/")).toBe("/Qurany/");
    expect(assetPath("/assets/logo.png", "/Qurany/")).toBe(
      "/Qurany/assets/logo.png",
    );
    expect(assetPath("fonts/lpmq-isep-misbah.ttf", "/Qurany")).toBe(
      "/Qurany/fonts/lpmq-isep-misbah.ttf",
    );
  });
});
