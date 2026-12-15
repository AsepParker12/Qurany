import { Preferences } from "@capacitor/preferences";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export interface Settings {
  theme: ThemeMode;
  reduceTransparency: boolean;
  reduceMotion: boolean;
  proxyUrl: string;
  arabicFontSize: number;
  translationFontSize: number;
  prayerCity: string;
  prayerCountry: string;
  tajweedEnabled: boolean;
}

// Proxy bawaan Qurany. Alamat ini bukan secret: client secret Quran
// Foundation tetap hanya ada di Cloudflare Worker, dan proxy membatasi
// endpoint serta jumlah permintaan per menit. Pengguna tidak perlu
// mengisi apa pun, tapi alamatnya bisa diganti di Pengaturan.
export const DEFAULT_PROXY_URL = "https://qurany-proxy.asyrafyafi12.workers.dev";

export const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  reduceTransparency: false,
  reduceMotion: false,
  proxyUrl: DEFAULT_PROXY_URL,
  arabicFontSize: 32,
  translationFontSize: 16,
  prayerCity: "Binjai",
  prayerCountry: "Indonesia",
  tajweedEnabled: true,
};

const KEY = "qurany.settings.v1";

export function resolveTheme(mode: ThemeMode, systemPrefersDark: boolean): ResolvedTheme {
  if (mode === "system") return systemPrefersDark ? "dark" : "light";
  return mode;
}

export function greetingForHour(hour: number): string {
  if (hour >= 4 && hour < 11) return "Selamat pagi";
  if (hour >= 11 && hour < 15) return "Selamat siang";
  if (hour >= 15 && hour < 19) return "Selamat sore";
  return "Selamat malam";
}

export function formatDateID(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatClock(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

function parseSettings(raw: string | null): Settings {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      theme:
        parsed.theme === "light" || parsed.theme === "dark" || parsed.theme === "system"
          ? parsed.theme
          : DEFAULT_SETTINGS.theme,
      reduceTransparency: parsed.reduceTransparency === true,
      reduceMotion: parsed.reduceMotion === true,
      proxyUrl:
        typeof parsed.proxyUrl === "string" && parsed.proxyUrl.trim()
          ? parsed.proxyUrl
          : DEFAULT_PROXY_URL,
      arabicFontSize:
        typeof parsed.arabicFontSize === "number"
          ? Math.min(48, Math.max(24, parsed.arabicFontSize))
          : DEFAULT_SETTINGS.arabicFontSize,
      translationFontSize:
        typeof parsed.translationFontSize === "number"
          ? Math.min(22, Math.max(13, parsed.translationFontSize))
          : DEFAULT_SETTINGS.translationFontSize,
      prayerCity:
        typeof parsed.prayerCity === "string" && parsed.prayerCity.trim()
          ? parsed.prayerCity
          : DEFAULT_SETTINGS.prayerCity,
      prayerCountry:
        typeof parsed.prayerCountry === "string" && parsed.prayerCountry.trim()
          ? parsed.prayerCountry
          : DEFAULT_SETTINGS.prayerCountry,
      tajweedEnabled: parsed.tajweedEnabled !== false,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function loadSettings(): Promise<Settings> {
  try {
    const { value } = await Preferences.get({ key: KEY });
    return parseSettings(value);
  } catch {
    return parseSettings(window.localStorage.getItem(KEY));
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  const raw = JSON.stringify(settings);
  try {
    await Preferences.set({ key: KEY, value: raw });
  } catch {
    window.localStorage.setItem(KEY, raw);
  }
}
