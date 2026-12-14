import { App as CapacitorApp } from "@capacitor/app";
import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_SETTINGS,
  formatClock,
  formatDateID,
  greetingForHour,
  loadSettings,
  resolveTheme,
  saveSettings,
  type Settings,
  type ThemeMode,
} from "./lib/settings";

type Tab = "home" | "settings";

const APP_VERSION = "0.1.0 (Tahap 1)";

function Wordmark() {
  return (
    <span className="wordmark" aria-label="qurany">
      quran<span className="wordmark-y">y</span>
    </span>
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

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 8.5A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5Zm9 5.2 2-1.5-2-3.4-2.3 1a7.6 7.6 0 0 0-1.7-1L16.6 6h-4l-.4 2.8a7.6 7.6 0 0 0-1.7 1l-2.3-1-2 3.4 2 1.5a7.8 7.8 0 0 0 0 2L6.2 17.2l2 3.4 2.3-1a7.6 7.6 0 0 0 1.7 1l.4 2.8h4l.4-2.8a7.6 7.6 0 0 0 1.7-1l2.3 1 2-3.4-2-1.5a7.8 7.8 0 0 0 0-2Z"
        fill="currentColor"
        transform="scale(0.92) translate(1 -1)"
      />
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

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [now, setNow] = useState(() => new Date());
  const [scrolled, setScrolled] = useState(false);
  const tabRef = useRef<Tab>("home");
  tabRef.current = tab;

  useEffect(() => {
    let active = true;
    loadSettings().then((loaded) => {
      if (active) setSettings(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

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
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [settings]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let remove: (() => Promise<void>) | undefined;
    CapacitorApp.addListener("backButton", () => {
      if (tabRef.current !== "home") {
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

  return (
    <div className="app">
      <div className="backdrop" aria-hidden="true">
        <span className="blob blob-a" />
        <span className="blob blob-b" />
        <span className="blob blob-c" />
      </div>

      <header className={`header glass${scrolled ? " header-shrunk" : ""}`}>
        <Wordmark />
        <span className="header-tag">Closer to the Quran, Every Day.</span>
      </header>

      <main
        className="content"
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 24)}
      >
        {tab === "home" ? (
          <section className="page" aria-label="Beranda">
            <p className="greeting">{greetingForHour(now.getHours())}</p>
            <h1 className="home-title">
              <Wordmark />
            </h1>
            <p className="tagline">Closer to the Quran, Every Day.</p>

            <div className="card clock-card">
              <p className="clock">{formatClock(now)}</p>
              <p className="date">{formatDateID(now)}</p>
            </div>

            <div className="card">
              <h2 className="card-title">Tahap 1, fondasi</h2>
              <p className="card-text">
                Ini fondasi Qurany: tampilan Liquid Glass, navigasi, dan pengaturan
                sudah berfungsi. Data Al-Qur'an belum dimuat di tahap ini. Teks ayat,
                terjemahan, dan tajwid akan diambil apa adanya dari Quran Foundation
                lewat Content Sync pada tahap berikutnya, tanpa diubah sedikit pun.
              </p>
            </div>

            <div className="card">
              <h2 className="card-title">Yang menyusul</h2>
              <ul className="stage-list">
                <li>Halaman baca Al-Qur'an dan terjemahan Bahasa Indonesia</li>
                <li>Tajwid berwarna sesuai data sumber</li>
                <li>Audio murottal, jadwal salat, kiblat, dan alarm azan</li>
              </ul>
              <p className="card-text">
                Menu fitur itu belum ditampilkan supaya tidak ada tombol kosong.
              </p>
            </div>
          </section>
        ) : (
          <section className="page" aria-label="Pengaturan">
            <h1 className="page-title">Pengaturan</h1>

            <div className="card">
              <h2 className="card-title">Tema</h2>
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
            </div>

            <div className="card">
              <h2 className="card-title">Aksesibilitas</h2>
              <Toggle
                label="Kurangi Transparansi"
                description="Permukaan kaca dibuat solid supaya teks lebih kontras."
                checked={settings.reduceTransparency}
                onChange={(value) => update({ reduceTransparency: value })}
              />
              <Toggle
                label="Kurangi Animasi"
                description="Gerakan dan transisi dibuat seminimal mungkin."
                checked={settings.reduceMotion}
                onChange={(value) => update({ reduceMotion: value })}
              />
            </div>

            <div className="card">
              <h2 className="card-title">Tentang</h2>
              <p className="card-text">Qurany versi {APP_VERSION}</p>
              <p className="card-text">
                Sumber data yang akan dipakai: Quran Foundation (teks Al-Qur'an,
                terjemahan, tajwid, audio), Qur'an Kementerian Agama Republik
                Indonesia (rujukan verifikasi), dan Aladhan (jadwal salat, tanggal
                Hijriah, kiblat).
              </p>
            </div>
          </section>
        )}
      </main>

      <nav className="bottom-nav glass" aria-label="Navigasi utama">
        <span
          className="nav-indicator"
          style={{ transform: `translateX(${tab === "home" ? 0 : 100}%)` }}
          aria-hidden="true"
        />
        <button
          type="button"
          className={`nav-item${tab === "home" ? " nav-active" : ""}`}
          aria-current={tab === "home" ? "page" : undefined}
          onClick={() => setTab("home")}
        >
          <HomeIcon />
          <span>Beranda</span>
        </button>
        <button
          type="button"
          className={`nav-item${tab === "settings" ? " nav-active" : ""}`}
          aria-current={tab === "settings" ? "page" : undefined}
          onClick={() => setTab("settings")}
        >
          <SettingsIcon />
          <span>Pengaturan</span>
        </button>
      </nav>
    </div>
  );
}
