// Alamat aset bundel mengikuti base path build. Android dan domain
// sendiri base-nya "/", GitHub Pages proyek base-nya "/Qurany/".
// Ganti domain nanti cukup ubah VITE_BASE_PATH saat build, tidak
// perlu mengubah kode.
export function normalizeBasePath(value: string | undefined): string {
  const trimmed = (value ?? "").trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export function assetPath(
  path: string,
  base: string = import.meta.env.BASE_URL,
): string {
  return `${normalizeBasePath(base)}${path.replace(/^\/+/, "")}`;
}
