// Cek update dari rilis GitHub Alqurany. Diam saja kalau sudah
// terbaru, tidak ada internet, atau datanya tidak terbaca.
export interface UpdateInfo {
  version: string;
  url: string;
}

export function parseVersion(value: string): number[] | null {
  const match = value.trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function isNewerVersion(latest: string, current: string): boolean {
  const a = parseVersion(latest);
  const b = parseVersion(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return false;
}

interface GithubRelease {
  tag_name?: string;
  html_url?: string;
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

export async function checkForUpdate(
  currentVersion: string,
  fetcher: typeof fetch = fetch,
): Promise<UpdateInfo | null> {
  try {
    const response = await fetcher(
      "https://api.github.com/repos/AsepParker12/Qurany/releases/latest",
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!response.ok) return null;
    const release = (await response.json()) as GithubRelease;
    return updateFromRelease(release, currentVersion);
  } catch {
    return null;
  }
}
