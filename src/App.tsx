import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import {
  Component,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type UIEvent,
} from "react";
import Quran, { type ReaderTarget } from "./features/Quran";
import Qibla from "./features/Qibla";
import Ibadah from "./features/Ibadah";
import Panduan from "./features/Panduan";
import Sedekah from "./features/Sedekah";
import type { PanduanGuide } from "./lib/panduan";
import { assetPath } from "./lib/assetPath";
import { RECITERS } from "./lib/audio";
import {
  checkForUpdate,
  fallbackApkUrl,
  latestApkDownloadUrl,
  type UpdateInfo,
} from "./lib/update";
import { IZHAR_NOTE, TAJWEED_RULE_INFO } from "./lib/tajweed";
import {
  applyLanguage,
  deviceLanguage,
  resolveLanguage,
  TAJWEED_EN,
  type LanguageMode,
} from "./lib/i18n";
import {
  getBookmarkList,
  getChapters,
  getLastRead,
  type BookmarkEntry,
  type LastRead,
} from "./lib/db";
import type { Chapter } from "./lib/quran";
import {
  cleanRegionName,
  countdownLabel,
  fetchPrayerDay,
  fetchPrayerDayByCoords,
  fetchPrayerMonth,
  fetchPrayerRange,
  nextPrayer,
  reverseGeocodePlace,
  timezoneLabel,
  type PrayerDay,
  type PrayerLocation,
} from "./lib/prayer";
import {
  filterCountries,
  filterRegions,
  loadRegions,
  regionTypeLabel,
  regionsForCountry,
  type CountryOption,
  type RegionOption,
  type RegionsData,
} from "./lib/regions";
import { loadPageStarts, pageOfVerse } from "./lib/pages";
import {
  DEFAULT_SETTINGS,
  formatDateID,
  loadSettings,
  prayerAlertFor,
  resolveTheme,
  saveSettings,
  type PrayerAlert,
  type Settings,
  type ThemeMode,
} from "./lib/settings";
import {
  ADHAN_DAYS_AHEAD,
  adhanNative,
  buildAdhanAlarms,
  type AdhanStatus,
} from "./lib/adhan";
import { locationNative } from "./lib/locationNative";
import { shareNative } from "./lib/shareNative";
import {
  clearLegacyUiState,
  createInitialUiState,
  updateUiState,
  type UiState,
} from "./lib/uiState";

// Batas error: satu menu yang gagal tampil, misalnya karena data
// lama rusak, tidak boleh menjatuhkan seluruh aplikasi. Menu lain
// tetap jalan, tombol Coba lagi memasang ulang menu itu saja.
// Bookmark dan tanda terakhir baca tidak dihapus.
class PaneBoundary extends Component<
  { label: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(): void {
    // Diam saja di layar, pemulihan lewat tombol Coba lagi.
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="page" aria-label={this.props.label}>
        <h1 className="page-title">{this.props.label}</h1>
        <div className="card">
          <h2 className="card-title">Menu ini gagal dibuka</h2>
          <p className="card-text">
            Data tersimpanmu tidak dihapus. Coba lagi, atau buka menu lain dulu.
          </p>
          <button
            type="button"
            className="primary-button"
            onClick={() => this.setState({ failed: false })}
          >
            Coba lagi
          </button>
        </div>
      </section>
    );
  }
}

type Tab = "home" | "quran" | "salat" | "settings";
const TABS: Tab[] = ["home", "quran", "salat", "settings"];

const APP_VERSION = "1.48";

function LogoMark() {
  return (
    <span className="logo-mark" role="img" aria-label="Alqurany">
      <img className="logo-light" src={assetPath("assets/logo.png")} alt="" />
      <img className="logo-dark" src={assetPath("assets/logo-dark.png")} alt="" />
    </span>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.7" fill="none" stroke="currentColor" strokeWidth="2.1" />
      <path d="M12 5.2v1.7M12 17.1v1.7M5.2 12h1.7M17.1 12h1.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M12 7.6V12l3.4 2.1" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="1.35" fill="currentColor" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="chevron">
      <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1Z"
        fill="currentColor"
      />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5.4C10.5 4 8.4 3.2 5.7 3.2c-.8 0-1.5.1-2.2.3v15.6c.7-.2 1.4-.3 2.2-.3 2.7 0 4.8.8 6.3 2.2 1.5-1.4 3.6-2.2 6.3-2.2.8 0 1.5.1 2.2.3V3.5c-.7-.2-1.4-.3-2.2-.3-2.7 0-4.8.8-6.3 2.2Z" fill="currentColor" />
      <path d="M12 5.4v15.6" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.4" />
      <path d="M6.2 7.2c1.7 0 3 .4 4.1 1.2M6.2 10.4c1.7 0 3 .4 4.1 1.2M13.7 8.4c1.1-.8 2.4-1.2 4.1-1.2M13.7 11.6c1.1-.8 2.4-1.2 4.1-1.2" fill="none" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}






// Ikon detail Beranda sesuai gambar acuan Yaff, digambar sendiri
// SVG berwarna navy, emas, teal, dan aksen hangat.
function OpenBookGoldIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 13c-4-3.4-9-4.6-15-3.8v25c6-.8 11 .4 15 3.8 4-3.4 9-4.6 15-3.8v-25c-6-.8-11 .4-15 3.8Z" fill="#fff7e6" stroke="#8a6420" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M24 13v25" stroke="#c9973f" strokeWidth="2" />
      <path d="M13 16.5c2.8-.3 5.2.3 7.4 1.8M13 22c2.8-.3 5.2.3 7.4 1.8M27.6 18.3c2.2-1.5 4.6-2.1 7.4-1.8M27.6 23.8c2.2-1.5 4.6-2.1 7.4-1.8" fill="none" stroke="#d9b36a" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function PrayPersonIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="27" cy="9" r="4.4" fill="#31567d" />
      <path d="M25 14c-5 2-8 7-8.5 13l-6 8h24l-7-8.5c-.8-5-1.6-9.5-2.5-12.5Z" fill="#31567d" />
      <path d="M6 38.5h36l-3 4H9Z" fill="#7fb3c8" />
      <path d="M13 38.5 24 30l11 8.5" fill="none" stroke="#c9973f" strokeWidth="2" />
    </svg>
  );
}
function QuranBookIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M13 6h24a3 3 0 0 1 3 3v33H16a3 3 0 0 1-3-3Z" fill="#173d63" stroke="#0f2c49" strokeWidth="2" />
      <path d="M13 6v33a3 3 0 0 0 3 3h24" fill="none" stroke="#c9973f" strokeWidth="2.4" />
      <rect x="19" y="12" width="15" height="20" rx="2" fill="none" stroke="#d9a94f" strokeWidth="1.8" />
      <path d="M29.5 17.5a5.2 5.2 0 1 0 3 8.7 6.4 6.4 0 0 1-3-8.7Z" fill="#e8bd67" />
      <path d="M18 42v-7l3 2.4L24 35v7l-3-2.4Z" fill="#b84a3a" />
    </svg>
  );
}
function MosqueClockIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M10 42V20h5v22ZM8 20c2.5-3 4-6.5 4.5-11C13 13.5 14.5 17 17 20Z" fill="#2e7d8c" />
      <path d="M15 42V29c0-6 4-9 9-12 5 3 9 6 9 12v13Z" fill="#e0a44f" stroke="#9a6420" strokeWidth="1.8" />
      <path d="M24 11a4 4 0 1 0 2.4 6.7A5 5 0 0 1 24 11Z" fill="#31567d" />
      <path d="M21 42v-7a3 3 0 0 1 6 0v7Z" fill="#173d63" />
      <circle cx="36" cy="36" r="8" fill="#ffffff" stroke="#173d63" strokeWidth="2.2" />
      <path d="M36 31v5l3.6 2.2" fill="none" stroke="#173d63" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
function KaabaCompassIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="16" fill="#eaf3f7" stroke="#c9973f" strokeWidth="2.2" />
      <path d="M24 3l3 8-3-2-3 2ZM24 45l-3-8 3 2 3-2ZM3 24l8-3-2 3 2 3ZM45 24l-8 3 2-3-2-3Z" fill="#31567d" />
      <path d="M24 15l9 4.5v10L24 34l-9-4.5v-10Z" fill="#173d63" />
      <path d="M15 19.5 24 24l9-4.5M24 24v10" fill="none" stroke="#d9a94f" strokeWidth="2" />
      <path d="M17.5 21.8 24 25l6.5-3.2" fill="none" stroke="#e8bd67" strokeWidth="2.6" />
    </svg>
  );
}
function TasbihBeadsIcon() {
  const beads = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2 - Math.PI / 2;
    return { x: 24 + Math.cos(a) * 13.5, y: 22 + Math.sin(a) * 13.5 };
  });
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      {beads.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r="2.7" fill="#22364f" />
      ))}
      <path d="M15 35l-4 7 8-3Z" fill="#c96a4a" />
    </svg>
  );
}
function HandHeartIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 24S13 17.5 13 10.8C13 7.6 15.4 5.5 18.2 5.5c2.3 0 4.4 1.3 5.8 3.4 1.4-2.1 3.5-3.4 5.8-3.4 2.8 0 5.2 2.1 5.2 5.3C35 17.5 24 24 24 24Z" fill="#e8836b" stroke="#b84a3a" strokeWidth="1.6" />
      <path d="M5 34h7v9H5z" fill="#2e7d8c" />
      <path d="M12 35c6-4 11-5.5 17-4l9 2.5c1.8.5 1.6 3-.3 3.4L24 40c-5 .8-9-.5-12-2.5Z" fill="#f2c49b" stroke="#9a6420" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}
function GearDetailIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M20.5 5h7l1 6.2c2 .8 3.8 2 5.3 3.5l5.9-2 3.5 6-4.9 3.9c.3 2.1.3 4.7 0 6.8l4.9 3.9-3.5 6-5.9-2c-1.5 1.5-3.3 2.7-5.3 3.5l-1 6.2h-7l-1-6.2c-2-.8-3.8-2-5.3-3.5l-5.9 2-3.5-6 4.9-3.9a17 17 0 0 1 0-6.8L4.8 18.7l3.5-6 5.9 2c1.5-1.5 3.3-2.7 5.3-3.5Z" fill="#5b8a72" stroke="#31567d" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="24" cy="24" r="8" fill="#f4f8fb" stroke="#e07b4f" strokeWidth="3" />
    </svg>
  );
}
function NavMosqueIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M9 42V22h4v20ZM7 22c2-2.6 3.2-5.6 4-9.5.8 3.9 2 6.9 4 9.5Z" fill="#2e7d8c" />
      <path d="M14 42V30c0-5.5 4.5-8.5 10-11.5C29.5 21.5 34 24.5 34 30v12Z" fill="#e0a44f" stroke="#9a6420" strokeWidth="1.8" />
      <path d="M21 42v-6.5a3 3 0 0 1 6 0V42Z" fill="#173d63" />
    </svg>
  );
}

// Corak geometri Islam seperti gambar acuan Yaff: kisi bintang
// delapan kecil berulang, belah ketupat, dan garis penghubung
// sangat tipis biru abu samar. Corak memudar ke kiri supaya
// tulisan dan panah tetap bersih terbaca.
function eightPointStar(cx: number, cy: number, r: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const angle = (Math.PI / 8) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.68;
    return `${(cx + Math.cos(angle) * radius).toFixed(1)},${(cy + Math.sin(angle) * radius).toFixed(1)}`;
  }).join(" ");
}

function OrnamentPattern({ className }: { className: string }) {
  const xs = [12, 36, 60, 84, 108, 132];
  const ys = [12, 36, 60, 84, 108];
  return (
    <svg className={className} viewBox="0 0 144 120" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="0.65">
        {ys.map((y) =>
          xs.map((x) => (
            <g key={`${x}-${y}`}>
              <polygon points={eightPointStar(x, y, 9.5)} />
              <polygon points={eightPointStar(x, y, 5.2)} />
              <path d={`M${x} ${y - 3.2}l3.2 3.2-3.2 3.2-3.2-3.2Z`} />
            </g>
          )),
        )}
        {ys.slice(0, -1).map((y) =>
          xs.slice(0, -1).map((x) => (
            <path
              key={`d-${x}-${y}`}
              d={`M${x + 12} ${y + 4}l8 8-8 8-8-8ZM${x + 12} ${y + 9}l3 3-3 3-3-3Z`}
            />
          )),
        )}
        <path d="M0 24h144M0 48h144M0 72h144M0 96h144M24 0v120M48 0v120M72 0v120M96 0v120M120 0v120" strokeWidth="0.35" />
      </g>
    </svg>
  );
}

// Ornamen tepi kanan kartu salat seperti acuan: jalinan bintang
// delapan dan belah ketupat garis emas tipis dengan isian teal
// samar, memudar ke kiri agar masjid dan tulisan tidak tertutup.
function PrayerOrnamentPattern({ className }: { className: string }) {
  const ys = [14, 42, 70, 98, 126, 154];
  return (
    <svg className={className} viewBox="0 0 84 168" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <g fill="none" stroke="#d9a94f" strokeWidth="0.85">
        {ys.map((y) => (
          <g key={y}>
            <polygon points={eightPointStar(58, y, 17)} fill="rgba(46,125,140,0.20)" />
            <polygon points={eightPointStar(58, y, 10.5)} />
            <path d={`M58 ${y - 5}l5 5-5 5-5-5Z`} fill="rgba(217,169,79,0.20)" />
            <polygon points={eightPointStar(28, y + 14, 11)} fill="rgba(46,125,140,0.13)" />
            <path d={`M28 ${y + 10}l4 4-4 4-4-4Z`} />
            <path d={`M41 ${y + 7}l8-7M41 ${y + 21}l8 7`} strokeWidth="0.6" />
          </g>
        ))}
        <path d="M76 0v168M45 0v168" strokeWidth="0.55" />
      </g>
    </svg>
  );
}

// Masjid detail kartu salat: kubah emas berpola, menara, bulan,
// bintang, digambar sendiri SVG.
function MosqueDetailed({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 260 150" aria-hidden="true">
      <path d="M196 18a15 15 0 1 0 9 25 18 18 0 0 1-9-25Z" fill="#e8bd67" />
      <path d="M160 26l2.2 5.4 5.4 2.2-5.4 2.2L160 41l-2.2-5.2-5.4-2.2 5.4-2.2Z" fill="#f0d08a" />
      <path d="M226 52l1.7 4.2 4.2 1.7-4.2 1.7-1.7 4.2-1.7-4.2-4.2-1.7 4.2-1.7Z" fill="#f0d08a" />
      <g stroke="#7c4d16" strokeWidth="1.6">
        <path d="M34 150V62h13v88ZM28 64c5-7 8-15 9.5-25C39 49 42 57 47 64Z" fill="#e9d3ac" />
        <path d="M30 86h17M30 108h17" stroke="#b98a45" />
        <path d="M214 150V62h13v88ZM208 64c5-7 8-15 9.5-25 1.5 10 4.5 18 9.5 25Z" fill="#e9d3ac" />
        <path d="M210 86h17M210 108h17" stroke="#b98a45" />
        <path d="M52 150v-34c0-12 8-19 20-23 12 4 20 11 20 23v34Z" fill="#e8b96e" />
        <path d="M168 150v-34c0-12 8-19 20-23 12 4 20 11 20 23v34Z" fill="#e8b96e" />
        <path d="M82 150V96c0-22 16-34 48-44 32 10 48 22 48 44v54Z" fill="#f0d9ae" />
        <path d="M96 92c4-24 16-38 34-47 18 9 30 23 34 47Z" fill="#e0a44f" />
        <path d="M108 78c14 6 30 6 44 0M116 62c9 5 19 5 28 0" fill="none" stroke="#b97c2c" />
        <path d="M130 28v14M124 34a6 6 0 1 0 4 10 7.5 7.5 0 0 1-4-10Z" fill="#e8bd67" />
      </g>
      <path d="M112 150v-30a18 18 0 0 1 36 0v30Z" fill="#1d5f6e" stroke="#d9a94f" strokeWidth="2.4" />
      <path d="M120 150v-24a10 10 0 0 1 20 0v24Z" fill="#123c4d" />
      <g fill="#31567d">
        <path d="M62 150v-16a6 6 0 0 1 12 0v16ZM186 150v-16a6 6 0 0 1 12 0v16ZM92 150v-14a5 5 0 0 1 10 0v14ZM158 150v-14a5 5 0 0 1 10 0v14Z" />
      </g>
      <path d="M82 108h96" stroke="#2e7d8c" strokeWidth="5" />
    </svg>
  );
}


function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z"
        fill="currentColor"
      />
      {on ? (
        <path
          d="M15 9.2a4 4 0 0 1 0 5.6M17.4 6.8a7.4 7.4 0 0 1 0 10.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="m15.5 9.5 5 5m0-5-5 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10.3 3.2h3.4l.5 2.7c.7.3 1.3.7 1.9 1.2l2.6-1 1.7 3-2.2 1.7c.1.7.1 1.7 0 2.4l2.2 1.7-1.7 3-2.6-1c-.6.5-1.2.9-1.9 1.2l-.5 2.7h-3.4l-.5-2.7c-.7-.3-1.3-.7-1.9-1.2l-2.6 1-1.7-3 2.2-1.7a7.8 7.8 0 0 1 0-2.4L3.6 9.1l1.7-3 2.6 1c.6-.5 1.2-.9 1.9-1.2Z" fill="currentColor" />
      <circle cx="12" cy="12" r="3.1" fill="#ffffff" fillOpacity="0.92" />
      <circle cx="12" cy="12" r="1.45" fill="currentColor" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2.1" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="8" cy="13.5" r="1.3" fill="currentColor" />
      <circle cx="12" cy="13.5" r="1.3" fill="currentColor" />
      <circle cx="16" cy="13.5" r="1.3" fill="currentColor" />
      <circle cx="8" cy="17" r="1.3" fill="currentColor" />
      <circle cx="12" cy="17" r="1.3" fill="currentColor" />
    </svg>
  );
}

function TargetIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" strokeWidth="2.1" />
      <circle cx="12" cy="12" r="2.6" fill="currentColor" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 12 3.5 6.5 6.5 0 0 1 18.5 10C18.5 15.4 12 21 12 21Z" fill="currentColor" />
      <circle cx="12" cy="10" r="2.4" fill="var(--bg)" />
    </svg>
  );
}

function DotsIcon() {
  return (
    <span className="dots-vertical" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="6" cy="12" r="2.6" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="5.5" r="2.6" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="18.5" r="2.6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="m8.3 10.8 6.9-4M8.3 13.2l6.9 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 11v5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="7.8" r="1.3" fill="currentColor" />
    </svg>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      className="setting-row"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      <span className="setting-text">
        <span className="setting-label">{label}</span>
        <span className="setting-desc">{description}</span>
      </span>
      <span className={`switch${checked ? " switch-on" : ""}`} aria-hidden="true">
        <span className="switch-thumb" />
      </span>
    </button>
  );
}

// Tabel jadwal bulanan muat selebar layar. Cubitan dua jari
// memperbesar tabelnya saja, bukan seluruh aplikasi. Saat sudah
// besar, satu jari menggeser tabel, ketuk dua kali balik normal.
function MonthZoom({ children }: { children: React.ReactNode }) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const gestureRef = useRef<{
    mode: "pinch" | "pan" | null;
    startDistance: number;
    startScale: number;
    startX: number;
    startY: number;
    startTouchX: number;
    startTouchY: number;
    lastTap: number;
  }>({
    mode: null,
    startDistance: 0,
    startScale: 1,
    startX: 0,
    startY: 0,
    startTouchX: 0,
    startTouchY: 0,
    lastTap: 0,
  });

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const clampView = (next: { scale: number; x: number; y: number }) => {
      const scale = Math.min(2.5, Math.max(1, next.scale));
      if (scale <= 1.02) return { scale: 1, x: 0, y: 0 };
      const table = box.firstElementChild as HTMLElement | null;
      const width = table?.offsetWidth ?? box.clientWidth;
      const height = table?.offsetHeight ?? box.clientHeight;
      return {
        scale,
        x: Math.min(0, Math.max(box.clientWidth - width * scale, next.x)),
        y: Math.min(0, Math.max(box.clientHeight - height * scale, next.y)),
      };
    };
    const distance = (a: Touch, b: Touch) =>
      Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const onStart = (event: TouchEvent) => {
      const gesture = gestureRef.current;
      if (event.touches.length === 2) {
        gesture.mode = "pinch";
        gesture.startDistance = distance(event.touches[0], event.touches[1]);
        gesture.startScale = viewRef.current.scale;
        gesture.startX = viewRef.current.x;
        gesture.startY = viewRef.current.y;
        gesture.startTouchX =
          (event.touches[0].clientX + event.touches[1].clientX) / 2;
        gesture.startTouchY =
          (event.touches[0].clientY + event.touches[1].clientY) / 2;
      } else if (event.touches.length === 1 && viewRef.current.scale > 1.02) {
        gesture.mode = "pan";
        gesture.startX = viewRef.current.x;
        gesture.startY = viewRef.current.y;
        gesture.startTouchX = event.touches[0].clientX;
        gesture.startTouchY = event.touches[0].clientY;
      }
    };
    const onMove = (event: TouchEvent) => {
      const gesture = gestureRef.current;
      if (gesture.mode === "pinch" && event.touches.length === 2) {
        event.preventDefault();
        const rect = box.getBoundingClientRect();
        const midX =
          (event.touches[0].clientX + event.touches[1].clientX) / 2 - rect.left;
        const midY =
          (event.touches[0].clientY + event.touches[1].clientY) / 2 - rect.top;
        const startMidX = gesture.startTouchX - rect.left;
        const startMidY = gesture.startTouchY - rect.top;
        const scale = Math.min(
          2.5,
          Math.max(
            1,
            gesture.startScale *
              (distance(event.touches[0], event.touches[1]) /
                Math.max(1, gesture.startDistance)),
          ),
        );
        const ratio = scale / gesture.startScale;
        setView(
          clampView({
            scale,
            x: midX - (startMidX - gesture.startX) * ratio,
            y: midY - (startMidY - gesture.startY) * ratio,
          }),
        );
      } else if (gesture.mode === "pan" && event.touches.length === 1) {
        event.preventDefault();
        setView(
          clampView({
            scale: viewRef.current.scale,
            x: gesture.startX + event.touches[0].clientX - gesture.startTouchX,
            y: gesture.startY + event.touches[0].clientY - gesture.startTouchY,
          }),
        );
      }
    };
    const onEnd = (event: TouchEvent) => {
      const gesture = gestureRef.current;
      if (event.touches.length === 0) {
        const wasPinch = gesture.mode === "pinch";
        gesture.mode = null;
        if (!wasPinch && viewRef.current.scale > 1.02) {
          const nowMs = Date.now();
          if (nowMs - gesture.lastTap < 320) {
            setView({ scale: 1, x: 0, y: 0 });
            gesture.lastTap = 0;
          } else {
            gesture.lastTap = nowMs;
          }
        }
      }
    };
    box.addEventListener("touchstart", onStart, { passive: true });
    box.addEventListener("touchmove", onMove, { passive: false });
    box.addEventListener("touchend", onEnd, { passive: true });
    box.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      box.removeEventListener("touchstart", onStart);
      box.removeEventListener("touchmove", onMove);
      box.removeEventListener("touchend", onEnd);
      box.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  return (
    <div
      ref={boxRef}
      className="month-scroll"
      style={{ touchAction: view.scale > 1.02 ? "none" : "pan-x pan-y" }}
    >
      <div
        className="month-zoom"
        style={{
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default function App() {
  // Proses baru selalu Beranda. Posisi hanya di memori proses ini,
  // jadi keluar tanpa menghapus recent apps tetap di layar terakhir,
  // dihapus dari recent apps mulai lagi dari Beranda.
  const [tab, setTab] = useState<Tab>("home");
  const [uiState, setUiState] = useState<UiState>(() => createInitialUiState());
  const uiStateRef = useRef<UiState>(uiState);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const language = resolveLanguage(settings.language, deviceLanguage());
  const [now, setNow] = useState(() => new Date());
  // Kepala Alqurany besar di posisi semula pas paling atas.
  // Begitu scroll turun dia menyusut kecil dan tetap kecil
  // selama scroll ke atas maupun ke bawah, cuma balik besar
  // pas sudah paling atas lagi. Tidak bisa dipencet.
  const [headerShrunk, setHeaderShrunk] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const [ibadahOpen, setIbadahOpen] = useState(false);
  const ibadahOpenRef = useRef(false);
  ibadahOpenRef.current = ibadahOpen;
  const [qiblaOpen, setQiblaOpen] = useState(false);
  const qiblaOpenRef = useRef(false);
  qiblaOpenRef.current = qiblaOpen;
  const [panduanOpen, setPanduanOpen] = useState(false);
  const panduanOpenRef = useRef(false);
  panduanOpenRef.current = panduanOpen;
  const [sedekahOpen, setSedekahOpen] = useState(false);
  const sedekahOpenRef = useRef(false);
  sedekahOpenRef.current = sedekahOpen;
  const [homeMenuOpen, setHomeMenuOpen] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  // Tombol Unduh aplikasi web langsung ke file APK. Awalnya file
  // versi ini, lalu diganti APK rilis terbaru dari API GitHub.
  const [downloadAppUrl, setDownloadAppUrl] = useState(() =>
    fallbackApkUrl(APP_VERSION),
  );
  useEffect(() => {
    if (Capacitor.isNativePlatform()) return;
    let hidup = true;
    void latestApkDownloadUrl(APP_VERSION).then((url) => {
      if (hidup) setDownloadAppUrl(url);
    });
    return () => {
      hidup = false;
    };
  }, []);

  // Cek update sekali saja pas aplikasi dibuka. Sudah terbaru
  // atau tidak ada internet, diam saja.
  useEffect(() => {
    // Dialog update APK hanya di Android. Versi web selalu yang
    // terbaru dari GitHub Pages, tidak perlu dialog unduh APK.
    if (!Capacitor.isNativePlatform()) return;
    let hidup = true;
    void checkForUpdate(APP_VERSION).then((info) => {
      if (hidup && info) setUpdateInfo(info);
    });
    return () => {
      hidup = false;
    };
  }, []);
  const homeMenuOpenRef = useRef(false);
  homeMenuOpenRef.current = homeMenuOpen;
  const [aboutOpen, setAboutOpen] = useState(false);
  const aboutOpenRef = useRef(false);
  aboutOpenRef.current = aboutOpen;
  const [panduanSelected, setPanduanSelected] =
    useState<PanduanGuide | null>(null);
  const panduanSelectedRef = useRef<PanduanGuide | null>(null);
  panduanSelectedRef.current = panduanSelected;
  const [navCollapsed, setNavCollapsed] = useState(false);
  // Khusus halaman baca: navigasi bawaan kecil satu tombol buku.
  // Lengkap hanya sesudah tombol itu dipencet, scroll bacaan
  // menyusutkannya lagi. Menu lain tetap perilaku lama.
  const [readerNavExpanded, setReaderNavExpanded] = useState(false);
  const contentRef = useRef<HTMLElement | null>(null);
  const lastScrollTopRef = useRef(0);
  const [lastRead, setLastRead] = useState<LastRead | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [openTarget, setOpenTarget] = useState<ReaderTarget | null>(null);
  const [prayerDay, setPrayerDay] = useState<PrayerDay | null>(null);
  const [prayerError, setPrayerError] = useState<string | null>(null);
  const [prayerLoading, setPrayerLoading] = useState(true);
  const [cityDraft, setCityDraft] = useState("");
  const [locationBusy, setLocationBusy] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [legendOpen, setLegendOpen] = useState(false);
  const [legendRule, setLegendRule] = useState<string | null>(null);
  const [countryDraft, setCountryDraft] = useState("");
  const [adhanStatus, setAdhanStatus] = useState<AdhanStatus | null>(null);
  const [alertDialog, setAlertDialog] = useState<{
    key: string;
    label: string;
  } | null>(null);
  const [monthOpen, setMonthOpen] = useState(false);
  const monthOpenRef = useRef(false);
  monthOpenRef.current = monthOpen;
  // Menu Al-Qur'an tetap terpasang sesudah pertama dibuka, dan
  // disiapkan diam-diam sesudah Beranda tampil. Akar nyendat dan
  // tampilan dobel di video Yaff: tiap pindah ke Al-Qur'an
  // komponennya dibuat ulang, tujuh query SQLite jalan lagi,
  // layar "Membuka data lokal..." tampil kosong, lalu daftar 114
  // surah muncul sekaligus sementara transisi kepala dan
  // indikator navigasi membeku di tengah jalan. Sekarang pindah
  // menu tinggal menampilkan yang sudah jadi.
  const [quranMounted, setQuranMounted] = useState(false);
  const [monthOffset, setMonthOffset] = useState(0);
  const [monthDays, setMonthDays] = useState<PrayerDay[]>([]);
  const [monthLoading, setMonthLoading] = useState(false);
  const [monthError, setMonthError] = useState<string | null>(null);
  const [countryOpen, setCountryOpen] = useState(false);
  const [countryQuery, setCountryQuery] = useState("");
  const [regionsData, setRegionsData] = useState<RegionsData | null>(null);
  const [regionsError, setRegionsError] = useState<string | null>(null);
  const [pickedCountry, setPickedCountry] = useState<CountryOption | null>(null);
  const [regionQuery, setRegionQuery] = useState("");
  const [continueOpen, setContinueOpen] = useState(false);
  const [continueClosing, setContinueClosing] = useState(false);
  const continueTimerRef = useRef<number | null>(null);
  const [bookmarkDialogOpen, setBookmarkDialogOpen] = useState(false);
  const [homeBookmarks, setHomeBookmarks] = useState<BookmarkEntry[]>([]);
  const [lastReadPage, setLastReadPage] = useState<number | null>(null);
  const tabRef = useRef<Tab>("home");
  tabRef.current = tab;

  const updateUi = useCallback((patch: Partial<UiState>) => {
    const next = updateUiState(uiStateRef.current, patch);
    if (next === uiStateRef.current) return;
    uiStateRef.current = next;
    setUiState(next);
  }, []);

  const refreshLastRead = useCallback(async () => {
    try {
      const [nextLastRead, nextChapters] = await Promise.all([
        getLastRead(),
        getChapters(),
      ]);
      setLastRead(nextLastRead);
      setChapters(nextChapters);
    } catch {
      setLastRead(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    clearLegacyUiState();
    loadSettings().then((loaded) => {
      if (!active) return;
      setSettings(loaded);
      setSettingsLoaded(true);
      setCityDraft(loaded.prayerCity);
      setCountryDraft(loaded.prayerCountry);
    });
    // Beranda tampil dulu. Buka database dan seed bundel jangan
    // menghalangi tampilan pertama, jalankan sesudah cat pertama.
    const idle = window.setTimeout(() => {
      if (active) void refreshLastRead();
    }, 60);
    return () => {
      active = false;
      window.clearTimeout(idle);
    };
  }, [refreshLastRead]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved = resolveTheme(settings.theme, media.matches);
      document.documentElement.dataset.theme = resolved;
      document.documentElement.classList.toggle(
        "reduce-transparency",
        settings.reduceTransparency,
      );
      document.documentElement.classList.toggle("reduce-motion", settings.reduceMotion);
      document.documentElement.dataset.arabicFont = settings.arabicFont;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [settings]);

  useEffect(() => applyLanguage(language), [language]);

  // Siapkan menu Al-Qur'an di latar sesudah cat pertama Beranda,
  // supaya ketukan pertama ke Al-Qur'an juga langsung tampil.
  useEffect(() => {
    const timer = window.setTimeout(() => setQuranMounted(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  // Hitung mundur salat granularitasnya menit. Timer tiap detik dulu
  // me-render ulang seluruh aplikasi termasuk halaman baca, itu sumber
  // nyendat. Sekarang cukup di Beranda dan Salat, tiap 20 detik.
  useEffect(() => {
    if (tab !== "home" && tab !== "salat") return;
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 20000);
    return () => window.clearInterval(timer);
  }, [tab]);

  const loadPrayer = useCallback(
    async (city: string, country: string, force = false) => {
      setPrayerLoading(true);
      try {
        const day = await fetchPrayerDay(city, country, new Date(), force);
        setPrayerDay(day);
        setPrayerError(null);
      } catch (err) {
        setPrayerDay(null);
        setPrayerError(
          err instanceof Error ? err.message : "Jadwal salat gagal dimuat.",
        );
      } finally {
        setPrayerLoading(false);
      }
    },
    [],
  );

  const loadPrayerCoords = useCallback(
    async (
      latitude: number,
      longitude: number,
      label: string,
      force = false,
      country = "Indonesia",
    ) => {
      setPrayerLoading(true);
      try {
        const day = await fetchPrayerDayByCoords(
          latitude,
          longitude,
          label,
          new Date(),
          force,
          country,
        );
        setPrayerDay(day);
        setPrayerError(null);
      } catch (err) {
        setPrayerDay(null);
        setPrayerError(
          err instanceof Error ? err.message : "Jadwal salat gagal dimuat.",
        );
      } finally {
        setPrayerLoading(false);
      }
    },
    [],
  );

  const hasPrayerLocation =
    (settings.prayerUseLocation &&
      settings.prayerLatitude !== null &&
      settings.prayerLongitude !== null) ||
    settings.prayerCity.trim() !== "";

  useEffect(() => {
    if (!settingsLoaded) return;
    if (!hasPrayerLocation) {
      // Belum memilih wilayah: jadwal belum tampil, tidak ada kota
      // bawaan. Yang sudah menyimpan wilayah tidak diubah.
      setPrayerDay(null);
      setPrayerError(null);
      setPrayerLoading(false);
      return;
    }
    if (
      settings.prayerUseLocation &&
      settings.prayerLatitude !== null &&
      settings.prayerLongitude !== null
    ) {
      void loadPrayerCoords(
        settings.prayerLatitude,
        settings.prayerLongitude,
        cleanRegionName(settings.prayerLocationLabel) || "Lokasi saya",
        false,
        settings.prayerCountry,
      );
    } else {
      void loadPrayer(settings.prayerCity, settings.prayerCountry);
    }
  }, [
    settingsLoaded,
    hasPrayerLocation,
    loadPrayer,
    loadPrayerCoords,
    settings.prayerCity,
    settings.prayerCountry,
    settings.prayerUseLocation,
    settings.prayerLatitude,
    settings.prayerLongitude,
    settings.prayerLocationLabel,
    settings.prayerCountry,
  ]);

  // Alarm azan: notifikasi waktu salat selalu dijadwalkan bila
  // wilayah dipilih, bunyi mengikuti saklar per waktu. Jadwal
  // dipasang 7 hari ke depan dan diperbarui tiap aplikasi dibuka
  // atau wilayah dan saklar berubah.
  const prayerAlertsKey = JSON.stringify(settings.prayerAlerts);
  useEffect(() => {
    if (!settingsLoaded || !adhanNative.isAvailable()) return;
    if (!hasPrayerLocation) {
      void adhanNative.cancelAll().catch(() => {});
      return;
    }
    let active = true;
    const location =
      settings.prayerUseLocation &&
      settings.prayerLatitude !== null &&
      settings.prayerLongitude !== null
        ? {
            kind: "coords" as const,
            latitude: settings.prayerLatitude,
            longitude: settings.prayerLongitude,
            label: cleanRegionName(settings.prayerLocationLabel) || "Lokasi saya",
            country: settings.prayerCountry,
          }
        : {
            kind: "city" as const,
            city: settings.prayerCity,
            country: settings.prayerCountry,
          };
    void (async () => {
      try {
        const days = await fetchPrayerRange(location, ADHAN_DAYS_AHEAD);
        if (!active || days.length === 0) return;
        const alarms = buildAdhanAlarms(days, settings.prayerAlerts);
        await adhanNative.schedule(alarms);
        if (active) setAdhanStatus(await adhanNative.getStatus());
      } catch {
        // Jadwal gagal dimuat: alarm lama yang masih berlaku tetap
        // terpasang, tidak dibatalkan.
      }
    })();
    return () => {
      active = false;
    };
  }, [
    settingsLoaded,
    hasPrayerLocation,
    prayerAlertsKey,
    settings.prayerCity,
    settings.prayerCountry,
    settings.prayerUseLocation,
    settings.prayerLatitude,
    settings.prayerLongitude,
    settings.prayerLocationLabel,
  ]);

  // Status izin azan dicek berkala selama menu Salat terbuka,
  // buat tombol izin di dialog pengaturan per salat.
  useEffect(() => {
    if (tab !== "salat" || !adhanNative.isAvailable()) return;
    const check = () =>
      void adhanNative
        .getStatus()
        .then(setAdhanStatus)
        .catch(() => {});
    check();
    const timer = window.setInterval(check, 1000);
    return () => window.clearInterval(timer);
  }, [tab]);


  useEffect(() => {
    let remove: (() => Promise<void>) | undefined;
    CapacitorApp.addListener("backButton", () => {
      if (aboutOpenRef.current) {
        setAboutOpen(false);
      } else if (homeMenuOpenRef.current) {
        setHomeMenuOpen(false);
      } else if (monthOpenRef.current) {
        setMonthOpen(false);
      } else if (panduanSelectedRef.current) {
        setPanduanSelected(null);
      } else if (panduanOpenRef.current) {
        setPanduanOpen(false);
      } else if (sedekahOpenRef.current) {
        setSedekahOpen(false);
      } else if (ibadahOpenRef.current) {
        setIbadahOpen(false);
      } else if (qiblaOpenRef.current) {
        setQiblaOpen(false);
      } else if (tabRef.current !== "home") {
        setTab("home");
      } else {
        void CapacitorApp.exitApp();
      }
    }).then((handle) => {
      remove = () => handle.remove();
    });
    return () => {
      void remove?.();
    };
  }, []);

  useEffect(() => {
    updateUi({ tab });
  }, [tab, updateUi]);

  const headerShrunkRef = useRef(false);
  const navCollapsedRef = useRef(false);
  const readerOpenRef = useRef(false);
  readerOpenRef.current = readerOpen && tab === "quran";
  const readerNavExpandedRef = useRef(false);
  const setReaderNavExpandedBoth = (value: boolean) => {
    if (readerNavExpandedRef.current === value) return;
    readerNavExpandedRef.current = value;
    setReaderNavExpanded(value);
  };
  // Navigasi hanya ciut dari gestur geser pengguna beneran, bukan
  // dari event scroll apa pun. Event scroll juga datang dari muat
  // data async, perubahan tinggi konten, auto-scroll murotal, dan
  // lompat ayat, itu yang bikin navigasi naik sendiri padahal
  // halaman tidak digeser pengguna.
  const gestureRef = useRef({
    touching: false,
    lastY: 0,
    down: 0,
    up: 0,
  });
  // Keyboard terbuka: navigasi tidak boleh ciut atau bergerak.
  const keyboardOpenRef = useRef(false);

  // Pindah menu: navigasi selalu penuh dan diam. Reset jalan sebelum
  // cat pertama (useLayoutEffect), bukan sesudahnya, supaya state
  // mengecil dari halaman sebelumnya tidak sempat tampil lalu
  // membuka beranimasi bertumpuk tombol mengecil di menu baru
  // padahal halaman itu belum digeser sama sekali.
  useLayoutEffect(() => {
    lastScrollTopRef.current = 0;
    headerShrunkRef.current = false;
    navCollapsedRef.current = false;
    gestureRef.current = { touching: false, lastY: 0, down: 0, up: 0 };
    setHeaderShrunk(false);
    setNavCollapsed(false);
    setReaderNavExpandedBoth(false);
    contentRef.current?.scrollTo({ top: 0 });
    if (tab === "quran") setQuranMounted(true);
    if (tab !== "quran") setReaderOpen(false);
    if (tab !== "salat") setMonthOpen(false);
    setHomeMenuOpen(false);
    setAboutOpen(false);
    if (tab !== "home") {
      setIbadahOpen(false);
      setQiblaOpen(false);
      setPanduanOpen(false);
      setPanduanSelected(null);
      setSedekahOpen(false);
    }
  }, [tab]);

  const setNavCollapsedBoth = (value: boolean) => {
    if (navCollapsedRef.current === value) return;
    navCollapsedRef.current = value;
    setNavCollapsed(value);
  };

  // Masuk atau keluar halaman baca selalu mulai dari navigasi
  // kecil, keadaan lengkap tidak terbawa ke bacaan berikutnya.
  useEffect(() => {
    setReaderNavExpandedBoth(false);
    // setReaderNavExpandedBoth stabil lewat ref.
  }, [readerOpen]);

  const setHeaderShrunkBoth = (value: boolean) => {
    if (headerShrunkRef.current === value) return;
    headerShrunkRef.current = value;
    setHeaderShrunk(value);
  };

  // Akumulasi jarak geser pengguna. Kepala menyusut sesudah
  // geser turun beneran dan tetap kecil selama halaman belum
  // paling atas, scroll naik di tengah tidak membesarkannya.
  // Navigasi bawah tetap membuka lagi sesudah geser naik.
  // Sentuhan kecil atau layout berubah tidak cukup.
  const noteUserScroll = (scrollDelta: number) => {
    if (keyboardOpenRef.current) return;
    const gesture = gestureRef.current;
    if (readerOpenRef.current) {
      // Di halaman baca scroll arah mana pun menyusutkan lagi.
      // Ambang kecil supaya sentuhan tidak sengaja tidak cukup,
      // tapi geseran baca biasa langsung mengecilkan.
      if (scrollDelta > 0) {
        gesture.down += scrollDelta;
        gesture.up = 0;
        if (gesture.down > 24) setHeaderShrunkBoth(true);
        if (gesture.down > 12) setReaderNavExpandedBoth(false);
      } else if (scrollDelta < 0) {
        gesture.up += -scrollDelta;
        gesture.down = 0;
        if (gesture.up > 12) setReaderNavExpandedBoth(false);
      }
      return;
    }
    const top = contentRef.current?.scrollTop ?? 0;
    if (scrollDelta > 0) {
      gesture.down += scrollDelta;
      gesture.up = 0;
      if (gesture.down > 24 && top > 24) setHeaderShrunkBoth(true);
      if (gesture.down > 56 && top > 120) {
        setNavCollapsedBoth(true);
      }
    } else if (scrollDelta < 0) {
      gesture.up += -scrollDelta;
      gesture.down = 0;
      if (gesture.up > 24) {
        setNavCollapsedBoth(false);
      }
    }
  };

  // Keyboard menimpa isi (adjustNothing + overlays-content), jadi
  // navigasi diam di bawah tertutup keyboard. Tugas di sini cuma
  // dua: cegah navigasi ciut selama ngetik, dan geser kolom ketik
  // masuk ke area yang tidak tertutup keyboard. Sesudah keyboard
  // tutup tidak ada yang diubah, navigasi kembali normal diam.
  useEffect(() => {
    let timer: number | undefined;
    const isField = (target: EventTarget | null) =>
      target instanceof HTMLElement &&
      (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
    const onFocusIn = (event: FocusEvent) => {
      if (!isField(event.target)) return;
      keyboardOpenRef.current = true;
      gestureRef.current = { touching: false, lastY: 0, down: 0, up: 0 };
      if (readerOpenRef.current) {
        setReaderNavExpandedBoth(false);
      } else {
        setNavCollapsedBoth(false);
      }
      const field = event.target as HTMLElement;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        field.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 300);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!isField(event.target)) return;
      window.clearTimeout(timer);
      // Pindah antar kolom ketik bukan keyboard tutup.
      if (!isField(event.relatedTarget)) keyboardOpenRef.current = false;
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
    // setNavCollapsedBoth stabil lewat ref, cukup pasang sekali.
  }, []);

  const handleContentScroll = (event: UIEvent<HTMLElement>) => {
    const top = event.currentTarget.scrollTop;
    if (top < 80 && !readerOpenRef.current) {
      setNavCollapsedBoth(false);
    }
    // Kepala cuma balik besar pas sudah paling atas, bukan
    // sekadar dekat atas atau pas scroll naik di tengah.
    if (top <= 2) {
      setHeaderShrunkBoth(false);
    }
    lastScrollTopRef.current = top;
  };

  const update = (patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void saveSettings(next);
      return next;
    });
  };

  const themeOptions: { value: ThemeMode; label: string }[] = [
    { value: "light", label: "Terang" },
    { value: "dark", label: "Gelap" },
    { value: "system", label: "Sistem" },
  ];
  const themeIndex = themeOptions.findIndex((option) => option.value === settings.theme);
  const tabIndex = TABS.indexOf(tab);
  const lastReadChapter = lastRead
    ? chapters.find((chapter) => chapter.chapter_number === lastRead.chapter_id)
    : null;

  const upcoming = prayerDay ? nextPrayer(prayerDay, now) : null;
  const timelineTimes = (prayerDay?.times ?? []).filter((time) =>
    ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].includes(time.key),
  );
  const timelineNextIndex = upcoming
    ? timelineTimes.findIndex((time) => time.label === upcoming.label)
    : -1;
  const lastReadProgress = lastRead
    ? Math.min(
        100,
        Math.max(
          2,
          (((lastRead.chapter_id - 1) +
            lastRead.verse_number /
              Math.max(1, lastReadChapter?.verses_count ?? 1)) /
            114) *
            100,
        ),
      )
    : 0;
  const prayerLocation: PrayerLocation | null = !hasPrayerLocation
    ? null
    : settings.prayerUseLocation &&
        settings.prayerLatitude !== null &&
        settings.prayerLongitude !== null
      ? {
          kind: "coords",
          latitude: settings.prayerLatitude,
          longitude: settings.prayerLongitude,
          label: cleanRegionName(settings.prayerLocationLabel) || "Lokasi saya",
          country: settings.prayerCountry,
        }
      : { kind: "city", city: settings.prayerCity, country: settings.prayerCountry };
  const prayerLocationKey = JSON.stringify(prayerLocation);

  // Jadwal bulanan dimuat saat dibuka atau ganti bulan.
  useEffect(() => {
    if (!monthOpen || !prayerLocation) return;
    let active = true;
    const base = new Date();
    const target = new Date(base.getFullYear(), base.getMonth() + monthOffset, 1);
    setMonthLoading(true);
    setMonthError(null);
    fetchPrayerMonth(
      prayerLocation,
      target.getFullYear(),
      target.getMonth() + 1,
    )
      .then((days) => {
        if (active) setMonthDays(days);
      })
      .catch((err: unknown) => {
        if (active) {
          setMonthDays([]);
          setMonthError(
            err instanceof Error ? err.message : "Jadwal bulanan gagal dimuat.",
          );
        }
      })
      .finally(() => {
        if (active) setMonthLoading(false);
      });
    return () => {
      active = false;
    };
    // prayerLocationKey mewakili isi prayerLocation.
  }, [monthOpen, monthOffset, prayerLocationKey]);

  // Halaman mushaf terakhir dibaca, untuk dialog Lanjut Membaca.
  useEffect(() => {
    if (!continueOpen || !lastRead || chapters.length === 0) return;
    let active = true;
    loadPageStarts()
      .then((starts) => {
        if (active) {
          setLastReadPage(
            pageOfVerse(
              starts,
              chapters.map((chapter) => chapter.verses_count),
              lastRead.chapter_id,
              lastRead.verse_number,
            ),
          );
        }
      })
      .catch(() => {
        if (active) setLastReadPage(null);
      });
    return () => {
      active = false;
    };
  }, [continueOpen, lastRead, chapters]);

  const updatePrayerAlert = (key: string, patch: Partial<PrayerAlert>) => {
    const current = prayerAlertFor(settings.prayerAlerts, key);
    update({
      prayerAlerts: {
        ...settings.prayerAlerts,
        [key]: { ...current, ...patch },
      },
    });
    if (patch.sound === true && adhanNative.isAvailable()) {
      void adhanNative.requestNotifications().then(() =>
        adhanNative.getStatus().then(setAdhanStatus),
      );
    }
  };

  // Surah, Juz, Halaman di dialog adalah pilihan cara membaca.
  // Ketuk salah satu langsung lanjut dari tanda terakhir dibaca
  // dengan mode itu, bukan cuma membuka daftarnya.
  // Dialog Lanjut Membaca masuk dan keluar bertransisi halus.
  // Kurangi Animasi: langsung tertutup tanpa menunggu.
  const closeContinue = (after?: () => void) => {
    if (
      document.documentElement.classList.contains("reduce-motion") ||
      continueClosing
    ) {
      setContinueOpen(false);
      setContinueClosing(false);
      after?.();
      return;
    }
    setContinueClosing(true);
    if (continueTimerRef.current !== null) {
      window.clearTimeout(continueTimerRef.current);
    }
    continueTimerRef.current = window.setTimeout(() => {
      continueTimerRef.current = null;
      setContinueOpen(false);
      setContinueClosing(false);
      after?.();
    }, 230);
  };

  const openQuranMode = (mode: "surah" | "juz" | "halaman") => {
    closeContinue(() => {
      updateUi({ listMode: mode });
      if (lastRead) {
        setOpenTarget({
          chapter: lastRead.chapter_id,
          verse: lastRead.verse_number,
          mode,
          page: mode === "halaman" ? (lastReadPage ?? undefined) : undefined,
        });
      }
      setTab("quran");
    });
  };

  // Navigasi bawah selalu bisa pindah menu langsung, termasuk dari
  // Kiblat dan Tasbih. Akar masalah lama: subhalaman itu tab-nya
  // tetap "home", jadi pencet Beranda memanggil setTab("home") yang
  // tidak mengubah apa pun dan Kiblat atau Tasbih tetap terbuka.
  // Sekarang subhalaman selalu ditutup, menu sama pun kembali ke
  // isi menu itu.
  const goTab = (next: Tab) => {
    setMonthOpen(false);
    setIbadahOpen(false);
    setQiblaOpen(false);
    setPanduanOpen(false);
    setPanduanSelected(null);
    setSedekahOpen(false);
    setContinueOpen(false);
    setContinueClosing(false);
    setBookmarkDialogOpen(false);
    setHomeMenuOpen(false);
    setAboutOpen(false);
    setReaderNavExpandedBoth(false);
    if (next === tab) {
      contentRef.current?.scrollTo({ top: 0 });
      if (!readerOpenRef.current) {
        setNavCollapsed(false);
        navCollapsedRef.current = false;
      }
    }
    setTab(next);
  };

  const openBookmarkDialog = () => {
    closeContinue(() => setBookmarkDialogOpen(true));
    void getBookmarkList(null)
      .then(setHomeBookmarks)
      .catch(() => setHomeBookmarks([]));
  };

  const openCountryDialog = () => {
    setPickedCountry(null);
    setCountryQuery("");
    setRegionQuery("");
    setRegionsError(null);
    setLocationMessage(null);
    setCountryOpen(true);
    if (!regionsData) {
      loadRegions()
        .then(setRegionsData)
        .catch(() =>
          setRegionsError("Data negara gagal dimuat. Isi wilayah manual di bawah ini."),
        );
    }
  };

  const pickRegion = (country: CountryOption, region: RegionOption) => {
    setCountryOpen(false);
    setPickedCountry(null);
    setCountryQuery("");
    setRegionQuery("");
    setLocationMessage(null);
    if (country.iso2 === "ID" && region.capital) {
      setCityDraft(region.capital);
      setCountryDraft("Indonesia");
      update({
        prayerCity: region.capital,
        prayerCountry: "Indonesia",
        prayerUseLocation: false,
      });
      void loadPrayer(region.capital, "Indonesia", true);
      return;
    }
    setCityDraft(region.name);
    setCountryDraft(country.name);
    update({
      prayerCity: region.name,
      prayerCountry: country.name,
      prayerUseLocation: true,
      prayerLatitude: region.latitude,
      prayerLongitude: region.longitude,
      prayerLocationLabel: region.name,
    });
    void loadPrayerCoords(
      region.latitude,
      region.longitude,
      region.name,
      true,
      country.name,
    );
  };

  const pickCountryCapital = (country: CountryOption) => {
    const city = country.capital || country.name;
    setCountryOpen(false);
    setPickedCountry(null);
    setCountryQuery("");
    setRegionQuery("");
    setLocationMessage(null);
    setCityDraft(city);
    setCountryDraft(country.name);
    update({
      prayerCity: city,
      prayerCountry: country.name,
      prayerUseLocation: false,
    });
    void loadPrayer(city, country.name, true);
  };

  const saveCity = () => {
    const city = cityDraft.trim();
    const country = countryDraft.trim() || "Indonesia";
    if (!city) {
      setLocationMessage("Isi nama wilayah dulu.");
      return;
    }
    update({ prayerCity: city, prayerCountry: country, prayerUseLocation: false });
    setLocationMessage(null);
    setCountryOpen(false);
    void loadPrayer(city, country, true);
  };

  const useMyLocation = () => {
    setLocationBusy(true);
    setLocationMessage("Meminta izin lokasi...");
    void (async () => {
      try {
        // Native Android: izin runtime diminta plugin, koordinat
        // dari LocationManager. navigator.geolocation WebView
        // selalu gagal di HP, hanya cadangan web.
        const position = await locationNative.getCurrentPosition();
        const { latitude, longitude } = position;
        // Nama daerah selalu dicari ulang dari koordinat baru.
        // Dulu label native atau cache lama bisa membuat nama kota
        // kelihatan tidak berubah, dan kolom wilayah tidak ikut
        // diperbarui. Sekarang nama, negara, dan kolomnya semua
        // mengikuti lokasi baru, kata Kecamatan dibuang.
        const place = await reverseGeocodePlace(latitude, longitude);
        const label =
          place?.name ||
          cleanRegionName(position.label) ||
          `Lokasi saya (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`;
        const country = place?.country || "Indonesia";
        update({
          prayerUseLocation: true,
          prayerLatitude: latitude,
          prayerLongitude: longitude,
          prayerLocationLabel: label,
          prayerCity: label,
          prayerCountry: country,
        });
        setCityDraft(label);
        setCountryDraft(country);
        setLocationMessage(null);
        void loadPrayerCoords(latitude, longitude, label, true, country);
      } catch (err) {
        setLocationMessage(
          err instanceof Error
            ? err.message
            : "Lokasi tidak terbaca. Coba lagi, atau ketuk ikon pin.",
        );
      } finally {
        setLocationBusy(false);
      }
    })();
  };

  const shareApp = () => {
    setHomeMenuOpen(false);
    const text =
      "Alqurany, aplikasi Al-Qur'an dengan tajwid berwarna, jadwal salat, dan panduan shalat. Unduh di https://github.com/AsepParker12/Qurany/releases";
    if (shareNative.isAvailable()) {
      void shareNative.share("Alqurany", text).catch(() => {});
    } else if (navigator.share) {
      void navigator.share({ title: "Alqurany", text }).catch(() => {});
    } else {
      // Browser tanpa lembar bagikan: salin teksnya saja.
      void navigator.clipboard?.writeText(text).catch(() => {});
    }
  };

  const handleOpenTargetDone = useCallback(() => setOpenTarget(null), []);
  const handleQuranLastReadChange = useCallback(() => {
    void refreshLastRead();
  }, [refreshLastRead]);
  const handleMarkReadDone = useCallback(() => {
    void refreshLastRead();
    setTab("home");
  }, [refreshLastRead]);

  const readerNavActive = readerOpen && tab === "quran";
  const effectiveNavCollapsed = readerNavActive
    ? !readerNavExpanded
    : navCollapsed;

  const homeMain =
    tab === "home" && !sedekahOpen && !panduanOpen && !ibadahOpen && !qiblaOpen;
  // Logo alqurany hanya di Beranda utama, menu lain tanpa logo
  // dan isinya naik ke atas. Titik tiga hanya di Beranda utama.

  return (
    <div
      className={`app${homeMain ? " app-home" : ""}${
        readerNavActive && effectiveNavCollapsed ? " app-reader-nav-small" : ""
      }`}
    >
      <div className="backdrop" aria-hidden="true" />
      
      {homeMain ? (
        <header
          className={`header${headerShrunk ? " header-shrunk" : ""}`}
        >
          <span className="header-bg glass" aria-hidden="true" />
          <span className="header-inner">
            <LogoMark />
          </span>
        </header>
      ) : null}
      {updateInfo ? (
        <div className="update-backdrop" role="presentation">
          <section
            className="update-card"
            role="dialog"
            aria-modal="true"
            aria-label="Update tersedia"
          >
            <LogoMark />
            <h2>Update tersedia</h2>
            <p>
              Alqurany {updateInfo.version} sudah tayang. Versi terpasang{" "}
              {APP_VERSION}.
            </p>
            <div className="update-actions">
              <button
                type="button"
                className="update-later"
                onClick={() => setUpdateInfo(null)}
              >
                Nanti
              </button>
              <a
                className="update-download"
                href={updateInfo.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setUpdateInfo(null)}
              >
                Unduh update
              </a>
            </div>
          </section>
        </div>
      ) : null}
      {homeMain ? (
        <>
            {!Capacitor.isNativePlatform() ? (
              <a className="web-download-app" href={downloadAppUrl}>
                Unduh aplikasi
              </a>
            ) : null}
            {Capacitor.isNativePlatform() ? (
              <button
                type="button"
                className="home-menu-button"
                aria-label="Menu aplikasi"
                aria-haspopup="menu"
                aria-expanded={homeMenuOpen}
                onClick={() => setHomeMenuOpen((value) => !value)}
              >
                <DotsIcon />
              </button>
            ) : null}
            {Capacitor.isNativePlatform() && homeMenuOpen ? (
              <div
                className="home-menu-backdrop"
                onClick={() => setHomeMenuOpen(false)}
              >
                <div
                  className="home-menu-panel"
                  role="menu"
                  aria-label="Menu aplikasi"
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    className="home-menu-item"
                    role="menuitem"
                    onClick={shareApp}
                  >
                    <span className="home-menu-icon home-menu-icon-share"><ShareIcon /></span> Bagikan aplikasi
                  </button>
                  <button
                    type="button"
                    className="home-menu-item"
                    role="menuitem"
                    onClick={() => {
                      setHomeMenuOpen(false);
                      setAboutOpen(true);
                    }}
                  >
                    <span className="home-menu-icon home-menu-icon-info"><InfoIcon /></span> Tentang Aplikasi
                  </button>
                </div>
              </div>
            ) : null}
            {aboutOpen ? (
              <div
                className="dialog-backdrop"
                role="dialog"
                aria-modal="true"
                aria-label="Tentang Alqurany"
                onClick={() => setAboutOpen(false)}
              >
                <div
                  className="dialog-card about-card"
                  onClick={(event) => event.stopPropagation()}
                >
                  <LogoMark />
                  <h3 className="dialog-title">Tentang Alqurany</h3>
                  <p className="card-text">
                    Alqurany adalah aplikasi Al-Qur'an digital yang
                    dirancang untuk menemani aktivitas ibadah sehari-hari.
                    Menyediakan mushaf Al-Qur'an, terjemahan, tajwid
                    berwarna, audio murottal, jadwal salat, arah kiblat,
                    tasbih digital, serta panduan ibadah dalam satu
                    aplikasi.
                  </p>
                  <p className="card-text">
                    {language === "en"
                      ? `Alqurany focuses on reading comfort, ease of use, and accurate data sources, with offline access to the bundled reading. Version ${APP_VERSION}.`
                      : `Alqurany mengutamakan kenyamanan membaca, kemudahan penggunaan, dan keakuratan sumber data dengan dukungan akses offline untuk bacaan yang terbundel di aplikasi. Versi ${APP_VERSION}.`}
                  </p>
                  <h4 className="about-source-title">Sumber Data</h4>
                  <dl className="about-sources">
                    <div>
                      <dt>Al-Qur'an</dt>
                      <dd>
                        Teks Arab, transliterasi latin, dan terjemahan
                        bersumber dari EQuran.id dan Kementerian Agama RI.
                      </dd>
                    </div>
                    <div>
                      <dt>Mushaf dan Font Arab</dt>
                      <dd>
                        Font Mushaf Standar Indonesia dari LPMQ Kementerian
                        Agama RI.
                      </dd>
                    </div>
                    <div>
                      <dt>Tajwid</dt>
                      <dd>
                        Anotasi cpfair/quran-tajweed, warna tanda berhenti
                        mengikuti pedoman tajwid LPMQ.
                      </dd>
                    </div>
                    <div>
                      <dt>Murottal</dt>
                      <dd>Audio bacaan Al-Qur'an dari EQuran.id.</dd>
                    </div>
                    <div>
                      <dt>Jadwal Salat</dt>
                      <dd>
                        Perhitungan jadwal salat menggunakan metode
                        Kementerian Agama RI melalui Aladhan.
                      </dd>
                    </div>
                    <div>
                      <dt>Juz dan Halaman</dt>
                      <dd>
                        Struktur pembagian juz dan halaman mushaf berdasarkan
                        Tanzil.
                      </dd>
                    </div>
                    <div>
                      <dt>Negara dan Wilayah</dt>
                      <dd>
                        Data negara, provinsi, dan kota dari Countries States
                        Cities Database.
                      </dd>
                    </div>
                    <div>
                      <dt>Panduan Salat</dt>
                      <dd>
                        Materi panduan ibadah berdasarkan referensi
                        Kementerian Agama RI dan MUI.
                      </dd>
                    </div>
                    <div>
                      <dt>Bersedekah</dt>
                      <dd>
                        Tautan menuju situs resmi lembaga sosial dan
                        kemanusiaan.
                      </dd>
                    </div>
                  </dl>
                  <div className="dialog-actions">
                    <button
                      type="button"
                      className="dialog-close"
                      onClick={() => setAboutOpen(false)}
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
        </>
      ) : null}

      <main
        ref={contentRef}
        className={`content${readerOpen && tab === "quran" ? " content-reader" : ""}${
          (tab === "home" && !panduanOpen && !sedekahOpen) ||
          (tab === "salat" && !monthOpen)
            ? " content-fit"
            : ""
        }`}
        onScroll={handleContentScroll}
        onTouchStart={(event) => {
          gestureRef.current.touching = true;
          gestureRef.current.lastY = event.touches[0]?.clientY ?? 0;
          gestureRef.current.down = 0;
          gestureRef.current.up = 0;
        }}
        onTouchMove={(event) => {
          const y = event.touches[0]?.clientY ?? gestureRef.current.lastY;
          // Jari naik berarti halaman turun.
          noteUserScroll(gestureRef.current.lastY - y);
          gestureRef.current.lastY = y;
        }}
        onTouchEnd={() => {
          gestureRef.current.touching = false;
        }}
        onWheel={(event) => noteUserScroll(event.deltaY)}
      >
        {quranMounted || tab === "quran" ? (
          <div
            className={`tab-pane${tab === "quran" ? "" : " tab-pane-hidden"}`}
            aria-hidden={tab !== "quran"}
          >
            <PaneBoundary label="Al-Qur'an">
            <Quran
              active={tab === "quran"}
              reciterId={settings.reciterId}
              tajweedEnabled={settings.tajweedEnabled}
              arabicFontSize={settings.arabicFontSize}
              translationFontSize={settings.translationFontSize}
              showTranslation={settings.showTranslation}
              language={language}
              onReaderOpenChange={setReaderOpen}
              openTarget={openTarget}
              onOpenTargetDone={handleOpenTargetDone}
              onLastReadChange={handleQuranLastReadChange}
              onMarkReadDone={handleMarkReadDone}
              initialListMode={uiState.listMode}
              initialReader={uiState.reader}
              onPositionChange={updateUi}
            />
            </PaneBoundary>
          </div>
        ) : null}
        {tab === "home" && sedekahOpen ? (
          <Sedekah onBack={() => setSedekahOpen(false)} />
        ) : tab === "home" && panduanOpen ? (
          <Panduan
            selected={panduanSelected}
            onSelect={setPanduanSelected}
            onBack={() => setPanduanOpen(false)}
            language={language}
          />
        ) : tab === "home" && ibadahOpen ? (
          <section className="page page-fit tasbih-page" aria-label="Tasbih">
            <div className="subpage-head tasbih-page-head">
              <button
                type="button"
                className="subpage-back"
                onClick={() => setIbadahOpen(false)}
                aria-label="Kembali ke Beranda"
              >
                ‹
              </button>
              <h1 className="page-title salat-title">Tasbih</h1>
            </div>
            <Ibadah />
          </section>
        ) : tab === "home" && qiblaOpen ? (
          <section className="page page-fit qibla-page" aria-label="Kiblat">
            <div className="subpage-head">
              <button
                type="button"
                className="subpage-back"
                onClick={() => setQiblaOpen(false)}
                aria-label="Kembali ke Beranda"
              >
                ‹
              </button>
              <h1 className="page-title salat-title">Kiblat</h1>
            </div>
            <div className="card qibla-card">
              {!hasPrayerLocation ? (
                <>
                  <p className="card-text">Pilih wilayah dulu di menu Salat.</p>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => setTab("salat")}
                  >
                    Ke menu Salat
                  </button>
                </>
              ) : settings.prayerUseLocation &&
                settings.prayerLatitude !== null &&
                settings.prayerLongitude !== null ? (
                <Qibla
                  latitude={settings.prayerLatitude}
                  longitude={settings.prayerLongitude}
                  label={cleanRegionName(settings.prayerLocationLabel) || "lokasi saya"}
                />
              ) : prayerDay &&
                prayerDay.latitude !== null &&
                prayerDay.longitude !== null ? (
                <Qibla
                  latitude={prayerDay.latitude}
                  longitude={prayerDay.longitude}
                  label={prayerDay.city}
                />
              ) : (
                <p className="card-text">
                  Koordinat {settings.prayerCity} belum terbaca. Pilih
                  wilayah dulu di menu Salat.
                </p>
              )}
            </div>
          </section>
        ) : tab === "home" ? (
          <section className="page page-fit home-page" aria-label="Beranda">
            <div className="home-head">
              <p className="home-date">
                {language === "en"
                  ? new Intl.DateTimeFormat("en-GB", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }).format(now)
                  : formatDateID(now)}
                {prayerDay?.hijriLabel ? ` · ${prayerDay.hijriLabel}` : ""}
              </p>
              <p className="greeting">Assalamu'alaikum</p>
              <p className="greeting-sub">Semoga harimu penuh berkah <span className="greeting-sparkle" aria-hidden="true">✦</span></p>
            </div>

            <button
              type="button"
              className="next-prayer-card"
              onClick={() => setTab("salat")}
              aria-label="Buka jadwal salat lengkap"
            >
              <span className="next-prayer-top">
                <span className="next-prayer-label">
                  <ClockIcon /> SALAT BERIKUTNYA
                  {prayerDay ? ` · ${prayerDay.city.toUpperCase()}` : ""}
                  <PinIcon />
                </span>
                {upcoming ? (
                  <>
                    <span className="next-prayer-main">
                      {upcoming.label} {upcoming.time.replace(":", ".")}
                    </span>
                    <span className="next-prayer-count">
                      {countdownLabel(upcoming, now)}
                      {upcoming.tomorrow ? ", besok" : ""}
                    </span>
                  </>
                ) : (
                  <span className="next-prayer-count next-prayer-empty">
                    {!settingsLoaded || prayerLoading
                      ? "Memuat jadwal dari Aladhan..."
                      : !hasPrayerLocation
                        ? "Pilih wilayah dulu."
                        : (prayerError ?? "Jadwal belum tersedia. Ketuk untuk pilih wilayah.")}
                  </span>
                )}
                <MosqueDetailed className="next-prayer-mosque" />
                <PrayerOrnamentPattern className="next-prayer-ornament" />
                <span className="next-prayer-chevron" aria-hidden="true">
                  <ChevronIcon />
                </span>
              </span>
              {timelineTimes.length > 0 ? (
                <span className="prayer-timeline" aria-hidden="true">
                  {timelineTimes.map((time, index) => {
                    const state = upcoming?.tomorrow
                      ? index === 0
                        ? "next"
                        : "passed"
                      : index < timelineNextIndex
                        ? "passed"
                        : index === timelineNextIndex
                          ? "next"
                          : "later";
                    return (
                      <span key={time.key} className={`timeline-item timeline-${state}`}>
                        <span className="timeline-dot" />
                        <span className="timeline-name">{time.label}</span>
                      </span>
                    );
                  })}
                </span>
              ) : null}
            </button>

            <div className="home-pills">
              <button
                type="button"
                className="home-pill home-pill-last"
                onClick={() => {
                  setContinueClosing(false);
                  setContinueOpen(true);
                }}
              >
                <OrnamentPattern className="pill-ornament" />
                <OrnamentPattern className="pill-ornament pill-ornament-left" />
                <span className="home-pill-icon">
                  <OpenBookGoldIcon />
                </span>
                <span className="home-pill-text">
                  <span className="home-pill-label">Terakhir Baca</span>
                  {lastRead ? (
                    <span className="home-pill-sub">
                      {lastReadChapter?.name_simple ?? `Surah ${lastRead.chapter_id}`}, ayat {lastRead.verse_number}
                    </span>
                  ) : null}
                  <span className="last-read-track" aria-hidden="true">
                    <span style={{ width: `${lastReadProgress}%` }} />
                  </span>
                </span>
              </button>
              <button
                type="button"
                className="home-pill home-pill-guide"
                onClick={() => {
                  setPanduanSelected(null);
                  setPanduanOpen(true);
                }}
              >
                <OrnamentPattern className="pill-ornament" />
                <span className="home-pill-icon">
                  <PrayPersonIcon />
                </span>
                <span className="home-pill-label">Panduan Shalat</span>
                <ChevronIcon />
              </button>
            </div>

            <h2 className="section-title">Akses cepat</h2>
            <div className="home-tiles">
              <button type="button" className="home-tile home-tile-big tile-a" onClick={() => setTab("quran")}>
                <span className="home-tile-icon"><QuranBookIcon /></span>
                <span className="home-tile-label">Al-Qur'an</span>
                <OrnamentPattern className="tile-ornament" />
                <ChevronIcon />
              </button>
              <button type="button" className="home-tile home-tile-big tile-b" onClick={() => setTab("salat")}>
                <span className="home-tile-icon"><MosqueClockIcon /></span>
                <span className="home-tile-label">Jadwal Salat</span>
                <OrnamentPattern className="tile-ornament" />
                <ChevronIcon />
              </button>
              <button type="button" className="home-tile home-tile-big tile-c" onClick={() => setQiblaOpen(true)}>
                <span className="home-tile-icon"><KaabaCompassIcon /></span>
                <span className="home-tile-label">Kiblat</span>
                <OrnamentPattern className="tile-ornament" />
                <ChevronIcon />
              </button>
              <button
                type="button"
                className="home-tile home-tile-small tile-d"
                onClick={() => {
                  setIbadahOpen(true);
                  void refreshLastRead();
                }}
              >
                <span className="home-tile-icon"><TasbihBeadsIcon /></span>
                <span className="home-tile-label">Tasbih</span>
                <OrnamentPattern className="tile-ornament" />
                <ChevronIcon />
              </button>
              <button type="button" className="home-tile home-tile-small tile-f" onClick={() => setSedekahOpen(true)}>
                <span className="home-tile-icon"><HandHeartIcon /></span>
                <span className="home-tile-label">Bersedekah</span>
                <OrnamentPattern className="tile-ornament" />
                <ChevronIcon />
              </button>
              <button type="button" className="home-tile home-tile-small tile-e" onClick={() => setTab("settings")}>
                <span className="home-tile-icon"><GearDetailIcon /></span>
                <span className="home-tile-label">Pengaturan</span>
                <OrnamentPattern className="tile-ornament" />
                <ChevronIcon />
              </button>
            </div>

            {!Capacitor.isNativePlatform() ? (
              <button
                type="button"
                className="web-about-link"
                onClick={() => setAboutOpen(true)}
              >
                Tentang Alqurany
              </button>
            ) : null}

            {continueOpen ? (
              <div
                className={`dialog-backdrop${continueClosing ? " dialog-closing" : ""}`}
                role="dialog"
                aria-modal="true"
                aria-label="Lanjut Membaca"
                onClick={() => closeContinue()}
              >
                <div className="dialog-card" onClick={(event) => event.stopPropagation()}>
                  <h3 className="dialog-title">Lanjut Membaca</h3>
                  <p className="dialog-line">
                    Surat - Ayat -{" "}
                    {lastRead
                      ? `${lastReadChapter?.name_simple ?? `Surah ${lastRead.chapter_id}`} ${lastRead.verse_number}`
                      : "-"}
                  </p>
                  <p className="dialog-line">
                    Halaman - {lastReadPage ?? "-"}
                  </p>
                  <p className="card-text">Pilih mode:</p>
                  <div className="dialog-modes">
                    <button type="button" className="dialog-mode" onClick={() => openQuranMode("surah")}>
                      Surah
                    </button>
                    <button type="button" className="dialog-mode" onClick={() => openQuranMode("juz")}>
                      Juz
                    </button>
                    <button type="button" className="dialog-mode" onClick={() => openQuranMode("halaman")}>
                      Halaman
                    </button>
                  </div>
                  <div className="dialog-actions">
                    <button type="button" className="dialog-close" onClick={openBookmarkDialog}>
                      Riwayat
                    </button>
                    <button
                      type="button"
                      className="dialog-close"
                      onClick={() => closeContinue()}
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {bookmarkDialogOpen ? (
              <div
                className="dialog-backdrop"
                role="dialog"
                aria-modal="true"
                aria-label="Riwayat Bookmark"
                onClick={() => setBookmarkDialogOpen(false)}
              >
                <div className="dialog-card" onClick={(event) => event.stopPropagation()}>
                  <h3 className="dialog-title">Riwayat Bookmark</h3>
                  {homeBookmarks.length === 0 ? (
                    <p className="card-text dialog-empty">Belum ada riwayat bookmark.</p>
                  ) : (
                    <ul className="dialog-list">
                      {homeBookmarks.map((bookmark) => (
                        <li key={bookmark.verse_key}>
                          <button
                            type="button"
                            className="dialog-list-row dialog-list-button"
                            onClick={() => {
                              setBookmarkDialogOpen(false);
                              setOpenTarget({
                                chapter: bookmark.chapter_id,
                                verse: bookmark.verse_number,
                              });
                              setTab("quran");
                            }}
                          >
                            <span>
                              {bookmark.chapter_name}, ayat {bookmark.verse_number}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="dialog-actions">
                    <button
                      type="button"
                      className="dialog-close"
                      onClick={() => setBookmarkDialogOpen(false)}
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </section>
        ) : tab === "quran" ? null : tab === "salat" && monthOpen ? (
          <section className="page month-page" aria-label="Jadwal bulanan">
            <div className="subpage-head">
              <button
                type="button"
                className="subpage-back"
                onClick={() => setMonthOpen(false)}
                aria-label="Kembali ke Jadwal Shalat"
              >
                ‹
              </button>
              <h1 className="page-title salat-title">Jadwal Bulanan</h1>
            </div>
            {hasPrayerLocation ? (
              <div className="card month-card">
                <div className="month-titlebar">
                  <h2 className="month-title">
                    {new Intl.DateTimeFormat("id-ID", {
                      month: "long",
                      year: "numeric",
                    }).format(
                      new Date(now.getFullYear(), now.getMonth() + monthOffset, 1),
                    )}
                  </h2>
                </div>
                <div className="month-head">
                  <button
                    type="button"
                    className="month-nav"
                    onClick={() => setMonthOffset((value) => value - 1)}
                  >
                    ‹ Bulan Lalu
                  </button>
                  <button
                    type="button"
                    className="month-nav"
                    onClick={() => setMonthOffset((value) => value + 1)}
                  >
                    Bulan Depan ›
                  </button>
                </div>
                {monthLoading ? (
                  <p className="card-text">Memuat jadwal bulanan...</p>
                ) : monthError ? (
                  <p className="card-text">{monthError}</p>
                ) : (
                  <MonthZoom key={monthOffset}>
                    <table className="month-table">
                      <thead>
                        <tr>
                          <th>Tgl</th>
                          <th>Hijriah</th>
                          <th>Imsak</th>
                          <th>Subuh</th>
                          <th>Terbit</th>
                          <th>Zuhur</th>
                          <th>Asar</th>
                          <th>Magrib</th>
                          <th>Isya</th>
                        </tr>
                      </thead>
                      <tbody>
                        {monthDays.map((day) => {
                          const date = new Date(`${day.dateKey}T00:00:00`);
                          const isToday =
                            monthOffset === 0 && date.getDate() === now.getDate();
                          const timeOf = (key: string) =>
                            day.times.find((time) => time.key === key)?.time ??
                            "-";
                          return (
                            <tr key={day.dateKey} className={isToday ? "month-today" : ""}>
                              <td>
                                {new Intl.DateTimeFormat("id-ID", {
                                  weekday: "short",
                                }).format(date)}
                                , {String(date.getDate()).padStart(2, "0")}{" "}
                                {new Intl.DateTimeFormat("id-ID", {
                                  month: "short",
                                }).format(date)}
                              </td>
                              <td>{day.hijriLabel ?? "-"}</td>
                              <td>{timeOf("Imsak")}</td>
                              <td>{timeOf("Fajr")}</td>
                              <td>{timeOf("Sunrise")}</td>
                              <td>{timeOf("Dhuhr")}</td>
                              <td>{timeOf("Asr")}</td>
                              <td>{timeOf("Maghrib")}</td>
                              <td>{timeOf("Isha")}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </MonthZoom>
                )}
              </div>
            ) : (
              <p className="card-text">Pilih wilayah dulu di Jadwal Shalat.</p>
            )}
          </section>
        ) : tab === "salat" ? (
          <section className="page page-fit salat-page" aria-label="Jadwal shalat">
            <div className="salat-head">
              <h1 className="page-title salat-title">Jadwal Shalat</h1>
              <div className="salat-head-actions">
                <button
                  type="button"
                  className="salat-head-button"
                  aria-label="Jadwal bulanan"
                  disabled={!hasPrayerLocation}
                  onClick={() => setMonthOpen(true)}
                >
                  <CalendarIcon />
                </button>
                <button
                  type="button"
                  className="salat-head-button"
                  aria-label="Gunakan lokasi saya"
                  disabled={locationBusy}
                  onClick={useMyLocation}
                >
                  <TargetIcon />
                </button>
                <button
                  type="button"
                  className="salat-head-button"
                  aria-label="Pilih Negara"
                  onClick={openCountryDialog}
                >
                  <PinIcon />
                </button>
              </div>
            </div>
            {locationBusy || locationMessage ? (
              <p className="card-text salat-location-message" role="status">
                {locationBusy ? "Mencari lokasi..." : locationMessage}
              </p>
            ) : null}

            {upcoming ? (
              <div className="next-prayer-card next-prayer-static">
                <span className="next-prayer-city">
                  <PinIcon />
                  {prayerDay
                    ? `${prayerDay.city}${timezoneLabel(prayerDay.timezone, now) ? ` · ${timezoneLabel(prayerDay.timezone, now)}` : ""}`
                    : ""}
                </span>
                <span className="next-prayer-date">
                  {language === "en"
                  ? new Intl.DateTimeFormat("en-GB", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }).format(now)
                  : formatDateID(now)}
                  {prayerDay?.hijriLabel ? ` · ${prayerDay.hijriLabel}` : ""}
                </span>
                <span className="next-prayer-label">
                  <ClockIcon /> Berikutnya
                </span>
                <span className="next-prayer-main">
                  {upcoming.label} {upcoming.time.replace(":", ".")}
                </span>
                <span className="next-prayer-count">
                  {countdownLabel(upcoming, now)}
                  {upcoming.tomorrow ? ", besok" : ""}
                </span>
              </div>
            ) : null}

            <div className={`card prayer-list-card${upcoming ? "" : " prayer-list-empty"}`}>
              {!settingsLoaded || prayerLoading ? (
                <p className="card-text">Memuat jadwal dari Aladhan...</p>
              ) : !hasPrayerLocation ? (
                <p className="card-text">
                  {"Jadwal belum tampil. Ketuk ikon lokasi di atas, atau ikon pin untuk pilih wilayah."}
                </p>
              ) : prayerError ? (
                <>
                  <p className="card-text">{prayerError}</p>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() =>
                      settings.prayerUseLocation &&
                      settings.prayerLatitude !== null &&
                      settings.prayerLongitude !== null
                        ? void loadPrayerCoords(
                            settings.prayerLatitude,
                            settings.prayerLongitude,
                            cleanRegionName(settings.prayerLocationLabel) || "Lokasi saya",
                            true,
                            settings.prayerCountry,
                          )
                        : void loadPrayer(settings.prayerCity, settings.prayerCountry, true)
                    }
                  >
                    Coba lagi
                  </button>
                </>
              ) : prayerDay ? (
                prayerDay.times.map((time) => {
                  const isNext = upcoming?.label === time.label && !upcoming.tomorrow;
                  const obligatory =
                    time.key !== "Sunrise" && time.key !== "Imsak";
                  const alert = prayerAlertFor(settings.prayerAlerts, time.key);
                  const row = (
                    <>
                      <span>{time.label}</span>
                      <span className="prayer-row-end">
                        <span className="prayer-time">{time.time.replace(":", ".")}</span>
                        <span
                          className={`prayer-speaker${alert.sound ? " prayer-speaker-on" : ""}`}
                          aria-hidden="true"
                        >
                          <SpeakerIcon on={alert.sound} />
                        </span>
                      </span>
                    </>
                  );
                  return obligatory ? (
                    <button
                      key={time.key}
                      type="button"
                      className={`prayer-row prayer-row-button${isNext ? " prayer-row-next" : ""}`}
                      aria-label={`Pengaturan ${time.label}`}
                      onClick={() =>
                        setAlertDialog({ key: time.key, label: time.label })
                      }
                    >
                      {row}
                    </button>
                  ) : (
                    <div
                      key={time.key}
                      className={`prayer-row${isNext ? " prayer-row-next" : ""}`}
                    >
                      {row}
                    </div>
                  );
                })
              ) : null}
            </div>


            {alertDialog ? (
              <div
                className="dialog-backdrop"
                role="dialog"
                aria-modal="true"
                aria-label={`Pengaturan ${alertDialog.label}`}
                onClick={() => setAlertDialog(null)}
              >
                <div className="dialog-card" onClick={(event) => event.stopPropagation()}>
                  <h3 className="dialog-title">Pengaturan {alertDialog.label}</h3>
                  {(
                    [
                      ["sound", "Suara Adzan"],
                      ["notify", "Notifikasi Salat"],
                      ["vibrate", "Getar"],
                    ] as const
                  ).map(([field, label]) => {
                    const alert = prayerAlertFor(
                      settings.prayerAlerts,
                      alertDialog.key,
                    );
                    return (
                      <button
                        key={field}
                        type="button"
                        className="setting-row dialog-toggle"
                        role="switch"
                        aria-checked={alert[field]}
                        onClick={() =>
                          updatePrayerAlert(alertDialog.key, {
                            [field]: !alert[field],
                          })
                        }
                      >
                        <span className="setting-text">
                          <span className="setting-label">{label}</span>
                        </span>
                        <span
                          className={`switch${alert[field] ? " switch-on" : ""}`}
                          aria-hidden="true"
                        >
                          <span className="switch-thumb" />
                        </span>
                      </button>
                    );
                  })}
                  {adhanNative.isAvailable() &&
                  adhanStatus &&
                  !adhanStatus.notificationsGranted ? (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() =>
                        void adhanNative.requestNotifications().then(() =>
                          adhanNative.getStatus().then(setAdhanStatus),
                        )
                      }
                    >
                      Izinkan notifikasi
                    </button>
                  ) : null}
                  {adhanNative.isAvailable() &&
                  adhanStatus &&
                  !adhanStatus.exactAlarmGranted ? (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => void adhanNative.openExactAlarmSettings()}
                    >
                      Izinkan alarm tepat waktu
                    </button>
                  ) : null}
                  <div className="dialog-actions">
                    <button
                      type="button"
                      className="dialog-close dialog-close-primary"
                      onClick={() => setAlertDialog(null)}
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {countryOpen ? (
              <div
                className="dialog-backdrop"
                role="dialog"
                aria-modal="true"
                aria-label={pickedCountry ? `Pilih daerah ${pickedCountry.nameId}` : "Pilih Negara"}
                onClick={() => setCountryOpen(false)}
              >
                <div className="dialog-card" onClick={(event) => event.stopPropagation()}>
                  {pickedCountry ? (
                    <>
                      <h3 className="dialog-title">{pickedCountry.nameId}</h3>
                      <input
                        className="text-input"
                        value={regionQuery}
                        onChange={(event) => setRegionQuery(event.target.value)}
                        placeholder={
                          pickedCountry.iso2 === "ID"
                            ? "Cari Provinsi..."
                            : "Cari daerah..."
                        }
                        aria-label="Cari daerah"
                      />
                      {regionsData &&
                      regionsForCountry(regionsData, pickedCountry).length === 0 ? (
                        <p className="card-text dialog-empty">
                          Daerah negara ini tidak ada di data.
                        </p>
                      ) : (
                        <ul className="dialog-list province-list">
                          {regionsData
                            ? filterRegions(
                                regionsForCountry(regionsData, pickedCountry),
                                regionQuery,
                              ).map((region) => (
                                <li key={region.name}>
                                  <button
                                    type="button"
                                    className="dialog-list-row dialog-list-button"
                                    onClick={() => pickRegion(pickedCountry, region)}
                                  >
                                    <span>{region.name}</span>
                                    <span className="dialog-list-end">
                                      {region.capital ?? regionTypeLabel(region.type)}
                                    </span>
                                  </button>
                                </li>
                              ))
                            : null}
                        </ul>
                      )}
                      <div className="dialog-actions">
                        <button
                          type="button"
                          className="dialog-close"
                          onClick={() => {
                            setPickedCountry(null);
                            setRegionQuery("");
                          }}
                        >
                          Kembali
                        </button>
                        {pickedCountry.capital ? (
                          <button
                            type="button"
                            className="dialog-close"
                            onClick={() => pickCountryCapital(pickedCountry)}
                          >
                            Pakai {pickedCountry.capital}
                          </button>
                        ) : null}
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="dialog-title">Pilih Negara</h3>
                      <input
                        className="text-input"
                        value={countryQuery}
                        onChange={(event) => setCountryQuery(event.target.value)}
                        placeholder="Cari Negara..."
                        aria-label="Cari Negara"
                      />
                      {regionsError ? (
                        <p className="card-text dialog-empty">{regionsError}</p>
                      ) : !regionsData ? (
                        <p className="card-text dialog-empty">Memuat negara...</p>
                      ) : (
                        <ul className="dialog-list province-list">
                          {filterCountries(regionsData.countries, countryQuery).map(
                            (country) => (
                              <li key={country.iso2}>
                                <button
                                  type="button"
                                  className="dialog-list-row dialog-list-button"
                                  onClick={() => {
                                    setPickedCountry(country);
                                    setRegionQuery("");
                                  }}
                                >
                                  <span>{country.nameId}</span>
                                  <span className="dialog-list-end">
                                    {country.capital}
                                  </span>
                                </button>
                              </li>
                            ),
                          )}
                        </ul>
                      )}
                      <p className="dialog-source">
                        Data negara dan daerah: Countries States Cities
                        Database, lisensi ODbL v1.0.
                      </p>
                      <div className="manual-region">
                        <p className="card-text">Atau isi manual:</p>
                        <input
                          className="text-input"
                          value={cityDraft}
                          onChange={(event) => setCityDraft(event.target.value)}
                          placeholder="Kota, misalnya Mekkah"
                          autoCapitalize="words"
                          aria-label="Nama wilayah"
                        />
                        <input
                          className="text-input city-country"
                          value={countryDraft}
                          onChange={(event) =>
                            setCountryDraft(event.target.value)
                          }
                          placeholder="Negara, misalnya Arab Saudi"
                          autoCapitalize="words"
                          aria-label="Negara"
                        />
                        {locationMessage ? (
                          <p className="card-text" role="status">
                            {locationMessage}
                          </p>
                        ) : null}
                        <button
                          type="button"
                          className="primary-button"
                          onClick={saveCity}
                        >
                          Simpan wilayah
                        </button>
                      </div>
                      <div className="dialog-actions">
                        <button
                          type="button"
                          className="dialog-close"
                          onClick={() => setCountryOpen(false)}
                        >
                          Tutup
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : null}
          </section>
        ) : (
          <section className="page settings-page" aria-label="Pengaturan">
            <h1 className="page-title">Pengaturan</h1>

            <div className="card">
              <h2 className="card-title">Tampilan</h2>
              <h3 className="settings-subhead">Bahasa</h3>
              <div className="segmented segmented-2 glass" role="tablist" aria-label="Bahasa">
                <span
                  className="segmented-indicator"
                  style={{
                    transform: `translateX(${language === "en" ? 100 : 0}%)`,
                  }}
                  aria-hidden="true"
                />
                {(
                  [
                    ["id", "Indonesia"],
                    ["en", "English"],
                  ] as [LanguageMode, string][]
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={language === value}
                    className={`segmented-item${language === value ? " segmented-active" : ""}`}
                    onClick={() => update({ language: value })}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="segmented glass" role="tablist" aria-label="Tema">
                <span
                  className="segmented-indicator"
                  style={{ transform: `translateX(${themeIndex * 100}%)` }}
                  aria-hidden="true"
                />
                {themeOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="tab"
                    aria-selected={settings.theme === option.value}
                    className={`segmented-item${
                      settings.theme === option.value ? " segmented-active" : ""
                    }`}
                    onClick={() => update({ theme: option.value })}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p className="card-text">Sistem mengikuti tema terang atau gelap HP kamu.</p>
            <Toggle
                label="Navigasi bawah"
                description="Menu tetap bisa dibuka dari Akses cepat Beranda."
                checked={settings.showBottomNav}
                onChange={(showBottomNav) => update({ showBottomNav })}
              />
              <Toggle
                label="Kurangi Transparansi"
                description="Latar kaca jadi pekat, teks lebih jelas."
                checked={settings.reduceTransparency}
                onChange={(value) => update({ reduceTransparency: value })}
              />
              <Toggle
                label="Kurangi Animasi"
                description="Gerakan layar dikurangi."
                checked={settings.reduceMotion}
                onChange={(value) => update({ reduceMotion: value })}
              />
                        </div>

            <div className="card">
              <h2 className="card-title">Bacaan</h2>
              <h3 className="settings-subhead">Huruf</h3>
              <div className="segmented segmented-2 glass" role="tablist" aria-label="Font Arab">
                <span
                  className="segmented-indicator"
                  style={{
                    transform: `translateX(${settings.arabicFont === "amiri" ? 100 : 0}%)`,
                  }}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  role="tab"
                  aria-selected={settings.arabicFont === "lpmq"}
                  className={`segmented-item${
                    settings.arabicFont === "lpmq" ? " segmented-active" : ""
                  }`}
                  onClick={() => update({ arabicFont: "lpmq" })}
                >
                  LPMQ Isep Misbah
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={settings.arabicFont === "amiri"}
                  className={`segmented-item${
                    settings.arabicFont === "amiri" ? " segmented-active" : ""
                  }`}
                  onClick={() => update({ arabicFont: "amiri" })}
                >
                  Amiri Quran
                </button>
              </div>
              <p className="card-text">
                LPMQ Isep Misbah font resmi Mushaf Standar Indonesia.
              </p>
              <label className="font-control">
                <span>Ukuran huruf Arab, {settings.arabicFontSize}px</span>
                <input
                  type="range"
                  min={24}
                  max={48}
                  step={1}
                  value={settings.arabicFontSize}
                  onChange={(event) =>
                    update({ arabicFontSize: Number(event.target.value) })
                  }
                />
              </label>
              <label className="font-control">
                <span>Ukuran terjemahan, {settings.translationFontSize}px</span>
                <input
                  type="range"
                  min={13}
                  max={22}
                  step={1}
                  value={settings.translationFontSize}
                  onChange={(event) =>
                    update({ translationFontSize: Number(event.target.value) })
                  }
                />
              </label>
            <Toggle
                label="Tampilkan arti"
                description="Matikan untuk membaca Arab saja."
                checked={settings.showTranslation}
                onChange={(showTranslation) => update({ showTranslation })}
              />
                            <h3 className="settings-subhead">Murotal</h3>
              <p className="card-text">Streaming dari EQuran.id, perlu internet.</p>
              <div className="reciter-list" role="radiogroup" aria-label="Qari murotal">
                {RECITERS.map((reciter) => (
                  <button
                    key={reciter.id}
                    type="button"
                    role="radio"
                    aria-checked={settings.reciterId === reciter.id}
                    className={`reciter-item${settings.reciterId === reciter.id ? " reciter-active" : ""}`}
                    onClick={() => update({ reciterId: reciter.id })}
                  >
                    {reciter.name}
                  </button>
                ))}
              </div>
                            <h3 className="settings-subhead">Tajwid</h3>
              <Toggle
                label="Tajwid berwarna"
                description="Ketuk bagian berwarna di ayat untuk penjelasan."
                checked={settings.tajweedEnabled}
                onChange={(tajweedEnabled) => update({ tajweedEnabled })}
              />
              <button
                type="button"
                className="secondary-button legend-toggle"
                aria-expanded={legendOpen}
                onClick={() => setLegendOpen((value) => !value)}
              >
                {legendOpen ? "Tutup legenda warna" : "Legenda warna tajwid"}
              </button>
              {legendOpen ? (
                <div className="tajweed-legend">
                  <p className="card-text">
                    Ketuk nama hukum di bawah ini, atau ketuk bagian
                    berwarna di ayat, untuk melihat penjelasannya.
                  </p>
                  <ul className="legend-list">
                    {Object.entries(TAJWEED_RULE_INFO).map(([rule, info]) => (
                      <li key={rule}>
                        <button
                          type="button"
                          className="legend-item"
                          aria-expanded={legendRule === rule}
                          onClick={() =>
                            setLegendRule(legendRule === rule ? null : rule)
                          }
                        >
                          <span
                            className={`legend-swatch tj-${rule}`}
                            aria-hidden="true"
                          />
                          {(language === "en" ? TAJWEED_EN[rule] : info)?.name ?? info.name}
                        </button>
                        {legendRule === rule ? (
                          <p className="card-text legend-explain">
                            {(language === "en" ? TAJWEED_EN[rule] : info)?.explanation ?? info.explanation}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <p className="card-text">{language === "en" ? "Stop-mark colours follow the LPMQ tajweed colour guide." : IZHAR_NOTE}</p>
                </div>
              ) : null}
                          </div>
          </section>
        )}
      </main>

      {!settings.showBottomNav && tab !== "home" && !readerOpen ? (
        <button
          type="button"
          className="nav-off-home glass"
          onClick={() => setTab("home")}
          aria-label="Kembali ke Beranda"
        >
          <HomeIcon />
          <span>Beranda</span>
        </button>
      ) : null}

      {settings.showBottomNav ? (
        <>
          <button
            type="button"
            className={`nav-collapsed-button glass${
              effectiveNavCollapsed ? " nav-collapsed-visible" : ""
            }${readerNavActive ? " nav-collapsed-reader" : ""}`}
            onClick={() => {
              if (readerNavActive) {
                setReaderNavExpandedBoth(true);
              } else {
                navCollapsedRef.current = false;
                setNavCollapsed(false);
              }
            }}
            aria-label="Buka navigasi"
            aria-expanded={readerNavActive ? readerNavExpanded : undefined}
            aria-hidden={!effectiveNavCollapsed}
            tabIndex={effectiveNavCollapsed ? 0 : -1}
          >
            {tab === "home" ? (
              <HomeIcon />
            ) : tab === "quran" ? (
              <BookIcon />
            ) : tab === "salat" ? (
              <NavMosqueIcon />
            ) : (
              <SettingsIcon />
            )}
          </button>
        <nav
          className={`bottom-nav bottom-nav-4 glass${
            effectiveNavCollapsed ? " bottom-nav-collapsed" : ""
          }${readerNavActive ? " bottom-nav-reader" : ""}`}
          aria-label="Navigasi utama"
          aria-hidden={effectiveNavCollapsed}
        >
          <span
            className="nav-indicator"
            style={{ transform: `translateX(${tabIndex * 100}%)` }}
            aria-hidden="true"
          />
          <button
            type="button"
            className={`nav-item${tab === "home" ? " nav-active" : ""}`}
            aria-current={tab === "home" ? "page" : undefined}
            tabIndex={effectiveNavCollapsed ? -1 : 0}
            onClick={() => goTab("home")}
          >
            <HomeIcon />
            <span>Beranda</span>
          </button>
          <button
            type="button"
            className={`nav-item${tab === "quran" ? " nav-active" : ""}`}
            aria-current={tab === "quran" ? "page" : undefined}
            tabIndex={effectiveNavCollapsed ? -1 : 0}
            onClick={() => goTab("quran")}
          >
            <BookIcon />
            <span>Al-Qur'an</span>
          </button>
          <button
            type="button"
            className={`nav-item${tab === "salat" ? " nav-active" : ""}`}
            aria-current={tab === "salat" ? "page" : undefined}
            tabIndex={effectiveNavCollapsed ? -1 : 0}
            onClick={() => goTab("salat")}
          >
            <NavMosqueIcon />
            <span>Salat</span>
          </button>
          <button
            type="button"
            className={`nav-item${tab === "settings" ? " nav-active" : ""}`}
            aria-current={tab === "settings" ? "page" : undefined}
            tabIndex={effectiveNavCollapsed ? -1 : 0}
            onClick={() => goTab("settings")}
          >
            <SettingsIcon />
            <span>Pengaturan</span>
          </button>
        </nav>
        </>
      ) : null}
    </div>
  );
}
