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

export async function checkForUpdate(
  currentVersion: string,
  fetcher: typeof fetch = fetch,
): Promise<UpdateInfo | null> {
  try {
    const response = await fetcher(
      "https://api.github.com/repos/AsepParker12/Qurany/releases?per_page=10",
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!response.ok) return null;
    const releases = (await response.json()) as GithubRelease[];
    if (!Array.isArray(releases)) return null;
    return updateFromReleases(releases, currentVersion);
  } catch {
    return null;
  }
}
