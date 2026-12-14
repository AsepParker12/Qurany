import { App as CapacitorApp } from "@capacitor/app";
import { useCallback, useEffect, useRef, useState } from "react";
import Quran, { type ReaderTarget } from "./features/Quran";
import { getChapters, getLastRead, type LastRead } from "./lib/db";
import { testProxy } from "./lib/sync";
import type { Chapter } from "./lib/quran";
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

type Tab = "home" | "quran" | "settings";
const TABS: Tab[] = ["home", "quran", "settings"];

const APP_VERSION = "0.2.0 (Tahap 2)";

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

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 5.2C10.6 3.9 8.6 3.2 6 3.2c-.7 0-1.4.1-2 .2v15.4c.6-.1 1.3-.2 2-.2 2.6 0 4.6.7 6 2 1.4-1.3 3.4-2 6-2 .7 0 1.4.1 2 .2V3.4c-.6-.1-1.3-.2-2-.2-2.6 0-4.6.7-6 2Zm0 13.1c-1.2-1-3-1.6-5-1.6-.3 0-.7 0-1 .1V5.4c.3 0 .7-.1 1-.1 2 0 3.8.6 5 1.6v11.4Zm6-1.6c-2 0-3.8.6-5 1.6V6.9c1.2-1 3-1.6 5-1.6.3 0 .7 0 1 .1v11.4c-.3-.1-.7-.1-1-.1Z"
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
  const [proxyDraft, setProxyDraft] = useState("");
  const [proxyMessage, setProxyMessage] = useState<string | null>(null);
  const [testingProxy, setTestingProxy] = useState(false);
  const [lastRead, setLastRead] = useState<LastRead | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [openTarget, setOpenTarget] = useState<ReaderTarget | null>(null);
  const tabRef = useRef<Tab>("home");
  tabRef.current = tab;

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
    loadSettings().then((loaded) => {
      if (!active) return;
      setSettings(loaded);
      setProxyDraft(loaded.proxyUrl);
    });
    void refreshLastRead();
    return () => {
      active = false;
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
  const tabIndex = TABS.indexOf(tab);
  const lastReadChapter = lastRead
    ? chapters.find((chapter) => chapter.chapter_number === lastRead.chapter_id)
    : null;

  const saveProxy = async () => {
    const url = proxyDraft.trim().replace(/\/+$/, "");
    update({ proxyUrl: url });
    if (!url) {
      setProxyMessage("Alamat proxy dikosongkan. Sync tidak bisa jalan sampai alamat diisi lagi.");
      return;
    }
    setTestingProxy(true);
    setProxyMessage(null);
    try {
      const environment = await testProxy(url);
      setProxyMessage(
        environment === "prelive"
          ? "Proxy terhubung, tetapi lingkungannya prelive. Data prelive hanya surah 1 dan 2, ganti QF_ENV di Worker menjadi production untuk data lengkap."
          : "Proxy terhubung dan secret-nya sudah terpasang. Buka tab Al-Qur'an lalu tekan Unduh data sekarang.",
      );
    } catch (err) {
      setProxyMessage(
        err instanceof Error
          ? err.message
          : "Proxy tidak menjawab. Cek alamatnya, lalu coba lagi.",
      );
    } finally {
      setTestingProxy(false);
    }
  };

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

            {lastRead ? (
              <button
                type="button"
                className="card continue-card"
                onClick={() => {
                  setOpenTarget({
                    chapter: lastRead.chapter_id,
                    verse: lastRead.verse_number,
                  });
                  setTab("quran");
                }}
              >
                <span className="card-title">Lanjut membaca</span>
                <span className="card-text">
                  {lastReadChapter?.name_simple ?? `Surah ${lastRead.chapter_id}`}, ayat{" "}
                  {lastRead.verse_number}
                </span>
              </button>
            ) : (
              <div className="card">
                <h2 className="card-title">Mulai membaca</h2>
                <p className="card-text">
                  Buka tab Al-Qur'an. Kalau data belum diunduh, di sana ada tombol
                  unduhnya, syaratnya proxy Quran Foundation sudah terpasang dan
                  alamatnya diisi di Pengaturan.
                </p>
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => setTab("quran")}
                >
                  Buka Al-Qur'an
                </button>
              </div>
            )}

            <div className="card">
              <h2 className="card-title">Sumber teks</h2>
              <p className="card-text">
                Teks ayat, terjemahan Kementerian Agama, dan batas juz diambil apa
                adanya dari Quran Foundation lewat Content Sync, lalu disimpan di HP.
                Qurany tidak mengubah huruf, arti, bacaan, atau tajwidnya.
              </p>
            </div>
          </section>
        ) : tab === "quran" ? (
          <Quran
            proxyUrl={settings.proxyUrl}
            arabicFontSize={settings.arabicFontSize}
            translationFontSize={settings.translationFontSize}
            onFontSize={(arabicFontSize, translationFontSize) =>
              update({ arabicFontSize, translationFontSize })
            }
            openTarget={openTarget}
            onOpenTargetDone={() => setOpenTarget(null)}
            onLastReadChange={() => void refreshLastRead()}
          />
        ) : (
          <section className="page" aria-label="Pengaturan">
            <h1 className="page-title">Pengaturan</h1>

            <div className="card">
              <h2 className="card-title">Sumber data</h2>
              <p className="card-text">
                Alamat proxy Cloudflare Worker kamu, contohnya
                https://qurany-proxy.subdomain.workers.dev. Client secret Quran
                Foundation tinggal di Worker itu, jangan pernah ditempel di sini.
              </p>
              <input
                className="text-input"
                value={proxyDraft}
                onChange={(event) => setProxyDraft(event.target.value)}
                placeholder="https://qurany-proxy.subdomain.workers.dev"
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                aria-label="Alamat proxy"
              />
              <button
                type="button"
                className="primary-button"
                disabled={testingProxy}
                onClick={() => void saveProxy()}
              >
                {testingProxy ? "Mengecek proxy..." : "Simpan dan tes koneksi"}
              </button>
              {proxyMessage ? <p className="card-text">{proxyMessage}</p> : null}
            </div>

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
                Teks Al-Qur'an, terjemahan, dan data audio dari Quran Foundation.
                Qur'an Kementerian Agama Republik Indonesia dipakai sebagai rujukan
                verifikasi. Jadwal salat, tanggal Hijriah, dan kiblat nanti dari
                Aladhan.
              </p>
            </div>
          </section>
        )}
      </main>

      <nav className="bottom-nav bottom-nav-3 glass" aria-label="Navigasi utama">
        <span
          className="nav-indicator"
          style={{ transform: `translateX(${tabIndex * 100}%)` }}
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
          className={`nav-item${tab === "quran" ? " nav-active" : ""}`}
          aria-current={tab === "quran" ? "page" : undefined}
          onClick={() => setTab("quran")}
        >
          <BookIcon />
          <span>Al-Qur'an</span>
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
