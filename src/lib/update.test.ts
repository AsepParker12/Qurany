import { describe, expect, it } from "vitest";
import {
  checkForUpdate,
  fallbackApkUrl,
  isNewerVersion,
  latestApkDownloadUrl,
  latestApkFromReleases,
  updateFromRelease,
  updateFromReleases,
} from "./update";

describe("cek update", () => {
  it("versi lebih baru terdeteksi", () => {
    expect(isNewerVersion("v0.38.0-debug", "0.37.0")).toBe(true);
    expect(isNewerVersion("v0.37.0-debug", "0.37.0")).toBe(false);
    expect(isNewerVersion("v0.36.9-debug", "0.37.0")).toBe(false);
    expect(isNewerVersion("v1.0.0", "0.37.0")).toBe(true);
  });

  it("versi dua angka terbaca dan tampil apa adanya", () => {
    expect(isNewerVersion("v1.47-debug", "0.47.0")).toBe(true);
    expect(isNewerVersion("v1.47-debug", "1.47")).toBe(false);
    expect(isNewerVersion("v1.47-debug", "1.47.0")).toBe(false);
    expect(isNewerVersion("v1.48-debug", "1.47")).toBe(true);
    expect(isNewerVersion("v0.47.0-debug", "1.47")).toBe(false);

    const info = updateFromRelease(
      {
        tag_name: "v1.47-debug",
        html_url: "https://github.com/AsepParker12/Qurany/releases/tag/v1.47-debug",
        assets: [
          {
            name: "qurany-1.47-debug.apk",
            browser_download_url:
              "https://github.com/AsepParker12/Qurany/releases/download/v1.47-debug/qurany-1.47-debug.apk",
          },
        ],
      },
      "0.47.0",
    );
    expect(info?.version).toBe("1.47");
    expect(info?.url).toContain("qurany-1.47-debug.apk");
    expect(
      updateFromReleases(
        [
          {
            tag_name: "v1.47-debug",
            draft: false,
            prerelease: true,
            html_url: "https://github.com/AsepParker12/Qurany/releases/tag/v1.47-debug",
            assets: [],
          },
          {
            tag_name: "v0.47.0-debug",
            draft: false,
            prerelease: true,
            html_url: "https://github.com/AsepParker12/Qurany/releases/tag/v0.47.0-debug",
            assets: [],
          },
        ],
        "0.47.0",
      )?.version,
    ).toBe("1.47");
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

  it("rilis prerelease paling baru terdeteksi dari daftar rilis", async () => {
    const daftar = [
      {
        tag_name: "v0.44.0-debug",
        draft: true,
        prerelease: true,
        html_url: "https://github.com/AsepParker12/Qurany/releases/tag/v0.44.0-debug",
        assets: [],
      },
      {
        tag_name: "v0.43.0-debug",
        draft: false,
        prerelease: true,
        html_url: "https://github.com/AsepParker12/Qurany/releases/tag/v0.43.0-debug",
        assets: [
          {
            name: "qurany-0.43.0-debug.apk",
            browser_download_url:
              "https://github.com/AsepParker12/Qurany/releases/download/v0.43.0-debug/qurany-0.43.0-debug.apk",
          },
        ],
      },
      {
        tag_name: "v0.42.0-debug",
        draft: false,
        prerelease: true,
        html_url: "https://github.com/AsepParker12/Qurany/releases/tag/v0.42.0-debug",
        assets: [],
      },
    ];
    expect(updateFromReleases(daftar, "0.42.0")?.version).toBe("0.43.0");
    expect(updateFromReleases(daftar, "0.43.0")).toBeNull();

    let urlDiminta = "";
    const fetcher = (async (url: string) => {
      urlDiminta = url;
      return { ok: true, json: async () => daftar };
    }) as unknown as typeof fetch;
    const info = await checkForUpdate("0.42.0", fetcher);
    expect(urlDiminta).toContain("/releases?per_page=");
    expect(urlDiminta).not.toContain("/releases/latest");
    expect(info?.url).toContain("qurany-0.43.0-debug.apk");
  });

  it("unduh aplikasi langsung file APK rilis terbaru", async () => {
    const daftar = [
      {
        tag_name: "v1.49-debug",
        draft: true,
        prerelease: true,
        assets: [
          {
            name: "qurany-1.49-debug.apk",
            browser_download_url:
              "https://github.com/AsepParker12/Qurany/releases/download/v1.49-debug/qurany-1.49-debug.apk",
          },
        ],
      },
      {
        tag_name: "v1.48-debug",
        draft: false,
        prerelease: true,
        assets: [
          {
            name: "qurany-1.48-debug.apk",
            browser_download_url:
              "https://github.com/AsepParker12/Qurany/releases/download/v1.48-debug/qurany-1.48-debug.apk",
          },
        ],
      },
      {
        tag_name: "v1.47-debug",
        draft: false,
        prerelease: true,
        assets: [
          {
            name: "qurany-1.47-debug.apk",
            browser_download_url:
              "https://github.com/AsepParker12/Qurany/releases/download/v1.47-debug/qurany-1.47-debug.apk",
          },
        ],
      },
    ];
    expect(latestApkFromReleases(daftar)?.url).toContain(
      "qurany-1.48-debug.apk",
    );
    const fetcher = (async () => ({
      ok: true,
      json: async () => daftar,
    })) as unknown as typeof fetch;
    await expect(latestApkDownloadUrl("1.47", fetcher)).resolves.toContain(
      "qurany-1.48-debug.apk",
    );
  });

  it("API gagal, unduh aplikasi pakai file versi aplikasi", async () => {
    expect(fallbackApkUrl("1.48")).toBe(
      "https://github.com/AsepParker12/Qurany/releases/download/v1.48-debug/qurany-1.48-debug.apk",
    );
    const gagal = (async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    await expect(latestApkDownloadUrl("1.48", gagal)).resolves.toBe(
      fallbackApkUrl("1.48"),
    );
    const kosong = (async () => ({
      ok: true,
      json: async () => [],
    })) as unknown as typeof fetch;
    await expect(latestApkDownloadUrl("1.48", kosong)).resolves.toBe(
      fallbackApkUrl("1.48"),
    );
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
