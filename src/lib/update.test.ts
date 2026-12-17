import { describe, expect, it } from "vitest";
import { checkForUpdate, isNewerVersion, updateFromRelease } from "./update";

describe("cek update", () => {
  it("versi lebih baru terdeteksi", () => {
    expect(isNewerVersion("v0.38.0-debug", "0.37.0")).toBe(true);
    expect(isNewerVersion("v0.37.0-debug", "0.37.0")).toBe(false);
    expect(isNewerVersion("v0.36.9-debug", "0.37.0")).toBe(false);
    expect(isNewerVersion("v1.0.0", "0.37.0")).toBe(true);
  });

  it("ambil link APK rilis terbaru", () => {
    const info = updateFromRelease(
      {
        tag_name: "v0.38.0-debug",
        html_url: "https://github.com/AsepParker12/Qurany/releases/tag/v0.38.0-debug",
        assets: [
          {
            name: "qurany-0.38.0-debug.apk",
            browser_download_url:
              "https://github.com/AsepParker12/Qurany/releases/download/v0.38.0-debug/qurany-0.38.0-debug.apk",
          },
        ],
      },
      "0.37.0",
    );
    expect(info?.version).toBe("0.38.0");
    expect(info?.url).toContain(".apk");
  });

  it("sudah terbaru atau gagal jaringan diam saja", async () => {
    expect(
      updateFromRelease({ tag_name: "v0.37.0-debug", html_url: "x" }, "0.37.0"),
    ).toBeNull();
    const gagal = (async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    await expect(checkForUpdate("0.37.0", gagal)).resolves.toBeNull();
  });
});
