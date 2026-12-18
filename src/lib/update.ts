// Cek update dari rilis GitHub Alqurany. Diam saja kalau sudah
// terbaru, tidak ada internet, atau datanya tidak terbaca.
export interface UpdateInfo {
  version: string;
  url: string;
}

// Versi boleh dua angka (1.47) atau tiga angka (0.47.0). Panjang
// hasil dibiarkan apa adanya supaya tampilan tetap 1.47, bukan 1.47.0.
export function parseVersion(value: string): number[] | null {
  const match = value.trim().match(/^v?(\d+)\.(\d+)(?:\.(\d+))?/);
  if (!match) return null;
  const parts = [Number(match[1]), Number(match[2])];
  if (match[3] !== undefined) parts.push(Number(match[3]));
  return parts;
}

export function isNewerVersion(latest: string, current: string): boolean {
  const a = parseVersion(latest);
  const b = parseVersion(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i += 1) {
    const latestPart = a[i] ?? 0;
    const currentPart = b[i] ?? 0;
    if (latestPart !== currentPart) return latestPart > currentPart;
  }
  return false;
}

interface GithubRelease {
  tag_name?: string;
  html_url?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: { name?: string; browser_download_url?: string }[];
}

export function updateFromRelease(
  release: GithubRelease,
  currentVersion: string,
): UpdateInfo | null {
  const tag = release.tag_name ?? "";
  const parsed = parseVersion(tag);
  if (!parsed || !isNewerVersion(tag, currentVersion)) return null;
  const apk = (release.assets ?? []).find(
    (asset) =>
      asset.name?.toLowerCase().endsWith(".apk") &&
      asset.browser_download_url,
  );
  const url = apk?.browser_download_url ?? release.html_url;
  if (!url) return null;
  return { version: parsed.join("."), url };
}

// Rilis Alqurany berstatus prerelease, jadi endpoint /releases/latest
// mengembalikan 404. Ambil daftar rilis dan pakai versi paling baru
// termasuk prerelease, draft dilewati.
export function updateFromReleases(
  releases: GithubRelease[],
  currentVersion: string,
): UpdateInfo | null {
  let best: UpdateInfo | null = null;
  for (const release of releases) {
    if (release.draft) continue;
    const info = updateFromRelease(release, currentVersion);
    if (info && (!best || isNewerVersion(info.version, best.version))) {
      best = info;
    }
  }
  return best;
}

async function fetchReleases(
  fetcher: typeof fetch,
): Promise<GithubRelease[] | null> {
  try {
    const response = await fetcher(
      "https://api.github.com/repos/AsepParker12/Qurany/releases?per_page=10",
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!response.ok) return null;
    const releases = (await response.json()) as GithubRelease[];
    return Array.isArray(releases) ? releases : null;
  } catch {
    return null;
  }
}

export async function checkForUpdate(
  currentVersion: string,
  fetcher: typeof fetch = fetch,
): Promise<UpdateInfo | null> {
  const releases = await fetchReleases(fetcher);
  return releases ? updateFromReleases(releases, currentVersion) : null;
}

// Alamat file APK langsung untuk versi yang diketahui, dipakai
// tombol Unduh aplikasi web sebelum API menjawab atau kalau API
// gagal, supaya ketukan tetap langsung mengunduh file.
export function fallbackApkUrl(version: string): string {
  return `https://github.com/AsepParker12/Qurany/releases/download/v${version}-debug/qurany-${version}-debug.apk`;
}

// APK rilis paling baru termasuk prerelease, draft dilewati, rilis
// tanpa file APK dilewati. Hanya alamat file, tidak pernah halaman
// rilis.
export function latestApkFromReleases(
  releases: GithubRelease[],
): UpdateInfo | null {
  let best: UpdateInfo | null = null;
  for (const release of releases) {
    if (release.draft) continue;
    const parsed = parseVersion(release.tag_name ?? "");
    if (!parsed) continue;
    const apk = (release.assets ?? []).find(
      (asset) =>
        asset.name?.toLowerCase().endsWith(".apk") &&
        asset.browser_download_url,
    );
    if (!apk?.browser_download_url) continue;
    const info = { version: parsed.join("."), url: apk.browser_download_url };
    if (!best || isNewerVersion(info.version, best.version)) best = info;
  }
  return best;
}

export async function latestApkDownloadUrl(
  currentVersion: string,
  fetcher: typeof fetch = fetch,
): Promise<string> {
  const releases = await fetchReleases(fetcher);
  const latest = releases ? latestApkFromReleases(releases) : null;
  return latest?.url ?? fallbackApkUrl(currentVersion);
}
