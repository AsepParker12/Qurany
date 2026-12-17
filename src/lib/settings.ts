import { Preferences } from "@capacitor/preferences";
import type { LanguageMode } from "./i18n";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
export type ArabicFont = "lpmq" | "amiri";

export interface PrayerAlert {
  sound: boolean;
  notify: boolean;
  vibrate: boolean;
}

export const PRAYER_ALERT_KEYS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

export function prayerAlertFor(
  alerts: Record<string, PrayerAlert>,
  key: string,
): PrayerAlert {
  return alerts[key] ?? { sound: false, notify: true, vibrate: true };
}

export interface Settings {
  language: LanguageMode;
  theme: ThemeMode;
  reduceTransparency: boolean;
  reduceMotion: boolean;
  arabicFont: ArabicFont;
  tajweedEnabled: boolean;
  reciterId: string;
  arabicFontSize: number;
  translationFontSize: number;
  prayerCity: string;
  prayerCountry: string;
  prayerUseLocation: boolean;
  prayerLatitude: number | null;
  prayerLongitude: number | null;
  prayerLocationLabel: string;
  showTranslation: boolean;
  showBottomNav: boolean;
  // Pengaturan per waktu salat seperti video acuan: suara adzan,
  // notifikasi salat, getar. Bawaan suara mati, notifikasi dan
  // getar nyala, jadi notifikasi tetap muncul walau bunyi mati.
  prayerAlerts: Record<string, PrayerAlert>;
}

export const DEFAULT_SETTINGS: Settings = {
  language: "system",
  theme: "light",
  reduceTransparency: false,
  reduceMotion: false,
  arabicFont: "lpmq",
  tajweedEnabled: true,
  reciterId: "05",
  arabicFontSize: 39,
  translationFontSize: 14,
  prayerCity: "",
  prayerCountry: "Indonesia",
  prayerUseLocation: false,
  prayerLatitude: null,
  prayerLongitude: null,
  prayerLocationLabel: "",
  showTranslation: true,
  showBottomNav: true,
  prayerAlerts: {},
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

// Bentuk lama adhanSound (bunyi saja) dibaca sebagai suara,
 // notifikasi dan getar dianggap nyala seperti sebelumnya.
function parsePrayerAlerts(
  parsed: Partial<Settings> & { adhanSound?: Record<string, boolean> },
): Record<string, PrayerAlert> {
  const alerts: Record<string, PrayerAlert> = {};
  if (
    parsed.prayerAlerts &&
    (typeof parsed.prayerAlerts !== "object" || Array.isArray(parsed.prayerAlerts))
  ) {
    parsed.prayerAlerts = undefined;
  }
  for (const key of PRAYER_ALERT_KEYS) {
    const saved = parsed.prayerAlerts?.[key];
    if (saved && typeof saved === "object") {
      alerts[key] = {
        sound: saved.sound === true,
        notify: saved.notify !== false,
        vibrate: saved.vibrate !== false,
      };
    } else if (parsed.adhanSound?.[key] === true) {
      alerts[key] = { sound: true, notify: true, vibrate: true };
    }
  }
  return alerts;
}

// Data tersimpan lama yang rusak tidak boleh membuat aplikasi
// gagal dibuka: bentuk apa pun yang tidak dikenal kembali ke
// bawaan, kolom yang masih benar dipertahankan.
export function parseSettings(raw: string | null): Settings {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const rawParsed: unknown = JSON.parse(raw);
    if (!rawParsed || typeof rawParsed !== "object" || Array.isArray(rawParsed)) {
      return DEFAULT_SETTINGS;
    }
    const parsed = rawParsed as Partial<Settings>;
    return {
      language:
        parsed.language === "id" || parsed.language === "en"
          ? parsed.language
          : "system",
      theme:
        parsed.theme === "light" || parsed.theme === "dark" || parsed.theme === "system"
          ? parsed.theme
          : DEFAULT_SETTINGS.theme,
      reduceTransparency: parsed.reduceTransparency === true,
      reduceMotion: parsed.reduceMotion === true,
      arabicFont: parsed.arabicFont === "amiri" ? "amiri" : "lpmq",
      tajweedEnabled: parsed.tajweedEnabled !== false,
      reciterId:
        typeof parsed.reciterId === "string" &&
        ["01", "02", "03", "04", "05", "06"].includes(parsed.reciterId)
          ? parsed.reciterId
          : DEFAULT_SETTINGS.reciterId,
      arabicFontSize:
        typeof parsed.arabicFontSize === "number" &&
        Number.isFinite(parsed.arabicFontSize)
          ? Math.min(48, Math.max(24, parsed.arabicFontSize))
          : DEFAULT_SETTINGS.arabicFontSize,
      translationFontSize:
        typeof parsed.translationFontSize === "number" &&
        Number.isFinite(parsed.translationFontSize)
          ? Math.min(22, Math.max(13, parsed.translationFontSize))
          : DEFAULT_SETTINGS.translationFontSize,
      // Wilayah yang sudah disimpan pengguna dipertahankan apa adanya.
      // Belum pernah memilih berarti kosong, tidak ada kota bawaan.
      prayerCity:
        typeof parsed.prayerCity === "string" ? parsed.prayerCity : "",
      prayerCountry:
        typeof parsed.prayerCountry === "string" && parsed.prayerCountry.trim()
          ? parsed.prayerCountry
          : DEFAULT_SETTINGS.prayerCountry,
      prayerUseLocation: parsed.prayerUseLocation === true,
      prayerLatitude:
        typeof parsed.prayerLatitude === "number" &&
        parsed.prayerLatitude >= -90 &&
        parsed.prayerLatitude <= 90
          ? parsed.prayerLatitude
          : null,
      prayerLongitude:
        typeof parsed.prayerLongitude === "number" &&
        parsed.prayerLongitude >= -180 &&
        parsed.prayerLongitude <= 180
          ? parsed.prayerLongitude
          : null,
      prayerLocationLabel:
        typeof parsed.prayerLocationLabel === "string"
          ? parsed.prayerLocationLabel
          : "",
      showTranslation: parsed.showTranslation !== false,
      showBottomNav: parsed.showBottomNav !== false,
      prayerAlerts: parsePrayerAlerts(parsed),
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
    try {
      return parseSettings(window.localStorage.getItem(KEY));
    } catch {
      return DEFAULT_SETTINGS;
    }
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  const raw = JSON.stringify(settings);
  try {
    await Preferences.set({ key: KEY, value: raw });
  } catch {
    try {
      window.localStorage.setItem(KEY, raw);
    } catch {
      // Penyimpanan penuh atau diblokir, pengaturan sesi ini tetap jalan.
    }
  }
}
