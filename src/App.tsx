import { App as CapacitorApp } from "@capacitor/app";
import { useCallback, useEffect, useRef, useState } from "react";
import Quran, { type ReaderTarget } from "./features/Quran";
import { getChapters, getCounts, getLastRead, getSyncState, type LastRead } from "./lib/db";
import { runSync, testProxy } from "./lib/sync";
import { countsComplete, syncDue, type Chapter } from "./lib/quran";
import {
  countdownLabel,
  fetchPrayerDay,
  nextPrayer,
  type PrayerDay,
} from "./lib/prayer";
import {
  DEFAULT_PROXY_URL,
  DEFAULT_SETTINGS,
  formatDateID,
  greetingForHour,
  loadSettings,
  resolveTheme,
  saveSettings,
  type Settings,
  type ThemeMode,
} from "./lib/settings";

type Tab = "home" | "quran" | "salat" | "settings";
const TABS: Tab[] = ["home", "quran", "salat", "settings"];

const APP_VERSION = "0.4.1 (Tajwid berwarna)";

function LogoMark() {
  return (
    <span className="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <circle cx="10.5" cy="10.5" r="6.2" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M16.7 4.5v13a2.5 2.5 0 0 1-5 0" fill="none" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function Wordmark() {
  return (
    <span className="wordmark" aria-label="qurany">
      quran<span className="wordmark-y">y</span>
    </span>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M12 7.5V12l3.2 2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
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
  const [prayerDay, setPrayerDay] = useState<PrayerDay | null>(null);
  const [prayerError, setPrayerError] = useState<string | null>(null);
  const [prayerLoading, setPrayerLoading] = useState(true);
  const [cityDraft, setCityDraft] = useState("");
  const [countryDraft, setCountryDraft] = useState("");
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [dataStatus, setDataStatus] = useState<string | null>(null);
  const autoSyncStarted = useRef(false);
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
      setCityDraft(loaded.prayerCity);
      setCountryDraft(loaded.prayerCountry);
      setSettingsLoaded(true);
    });
    void refreshLastRead();
    return () => {
      active = false;
    };
  }, [refreshLastRead]);

  // Data Al-Qur'an diunduh sendiri saat aplikasi pertama dibuka, lalu
  // disegarkan tiap 7 hari selagi online. Pengguna tidak perlu menekan
  // tombol unduh. Tombol manual tetap ada di tab Al-Qur'an untuk
  // mengulang kalau koneksi sempat putus.
  useEffect(() => {
    if (!settingsLoaded || autoSyncStarted.current) return;
    autoSyncStarted.current = true;
    void (async () => {
      try {
        const [counts, state] = await Promise.all([getCounts(), getSyncState()]);
        const needsSync = !countsComplete(counts) || syncDue(state?.last_sync_at ?? null, Date.now());
        if (!needsSync || !navigator.onLine) return;
        setDataStatus(
          counts.chapters > 0
            ? "Menyegarkan data Al-Qur'an..."
            : "Mengunduh data Al-Qur'an untuk pertama kali...",
        );
        const result = await runSync(settings.proxyUrl, {}, (progress) => {
          setDataStatus(progress.stage);
        });
        await refreshLastRead();
        setDataStatus(
          result.complete
            ? null
            : "Data belum lengkap. Buka tab Al-Qur'an untuk mengulang unduhan.",
        );
      } catch {
        setDataStatus("Data Al-Qur'an belum terunduh. Buka tab Al-Qur'an untuk mencoba lagi.");
      }
    })();
  }, [settingsLoaded, settings.proxyUrl, refreshLastRead]);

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

  useEffect(() => {
    void loadPrayer(settings.prayerCity, settings.prayerCountry);
  }, [loadPrayer, settings.prayerCity, settings.prayerCountry]);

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

  const upcoming = prayerDay ? nextPrayer(prayerDay, now) : null;
  const versesBefore = lastRead
    ? chapters
        .filter((chapter) => chapter.chapter_number < lastRead.chapter_id)
        .reduce((sum, chapter) => sum + chapter.verses_count, 0)
    : 0;
  const readProgress =
    lastRead && chapters.length > 0
      ? Math.min(100, Math.max(1, Math.round(((versesBefore + lastRead.verse_number) / 6236) * 100)))
      : 0;

  const openLastRead = () => {
    if (!lastRead) {
      setTab("quran");
      return;
    }
    setOpenTarget({ chapter: lastRead.chapter_id, verse: lastRead.verse_number });
    setTab("quran");
  };

  const saveCity = () => {
    const city = cityDraft.trim();
    const country = countryDraft.trim() || "Indonesia";
    if (!city) {
      setPrayerError("Isi nama kota dulu, contohnya Binjai.");
      return;
    }
    update({ prayerCity: city, prayerCountry: country });
    void loadPrayer(city, country, true);
  };

  const saveProxy = async () => {
    const url = proxyDraft.trim().replace(/\/+$/, "") || DEFAULT_PROXY_URL;
    setProxyDraft(url);
    update({ proxyUrl: url });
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
        <LogoMark />
        <Wordmark />
      </header>

      <main
        className="content"
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 24)}
      >
        {tab === "home" ? (
          <section className="page" aria-label="Beranda">
            <div className="home-head">
              <p className="home-date">
                {formatDateID(now)}
                {prayerDay?.hijriLabel ? ` · ${prayerDay.hijriLabel}` : ""}
              </p>
              <p className="greeting">{greetingForHour(now.getHours())}</p>
            </div>

            <button
              type="button"
              className="next-prayer-card"
              onClick={() => setTab("salat")}
              aria-label="Buka jadwal salat lengkap"
            >
              <span className="next-prayer-label">
                <ClockIcon /> Salat berikutnya
                {prayerDay ? ` · ${prayerDay.city}` : ""}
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
                <span className="next-prayer-count">
                  {prayerLoading
                    ? "Memuat jadwal dari Aladhan..."
                    : (prayerError ?? "Jadwal belum tersedia. Ketuk untuk mengatur kota.")}
                </span>
              )}
              <span className="next-prayer-chevron" aria-hidden="true">
                <ChevronIcon />
              </span>
            </button>

            {lastRead ? (
              <button type="button" className="card continue-card" onClick={openLastRead}>
                <span className="progress-ring" aria-hidden="true">
                  <svg viewBox="0 0 44 44">
                    <circle className="ring-track" cx="22" cy="22" r="18" />
                    <circle
                      className="ring-value"
                      cx="22"
                      cy="22"
                      r="18"
                      strokeDasharray={`${(readProgress / 100) * 113.1} 113.1`}
                    />
                  </svg>
                  <span>{readProgress}%</span>
                </span>
                <span className="continue-main">
                  <span className="continue-label">Lanjut membaca</span>
                  <span className="continue-title">
                    {lastReadChapter?.name_simple ?? `Surah ${lastRead.chapter_id}`}
                  </span>
                  <span className="continue-sub">
                    Ayat {lastRead.verse_number}
                    {lastReadChapter ? ` dari ${lastReadChapter.verses_count}` : ""}
                  </span>
                </span>
                <ChevronIcon />
              </button>
            ) : (
              <div className="card continue-empty">
                <h2 className="card-title">Mulai membaca</h2>
                <p className="card-text">
                  {dataStatus ??
                    "Belum ada bacaan terakhir. Data Al-Qur'an tersimpan di HP dan bisa dibaca offline."}
                </p>
                <button type="button" className="primary-button" onClick={() => setTab("quran")}>
                  Buka Al-Qur'an
                </button>
              </div>
            )}

            <h2 className="section-title">Akses cepat</h2>
            <div className="quick-grid">
              <button type="button" className="quick-item" onClick={() => setTab("quran")}>
                <span className="quick-icon"><BookIcon /></span>
                <span>Al-Qur'an</span>
              </button>
              <button type="button" className="quick-item" onClick={() => setTab("salat")}>
                <span className="quick-icon"><ClockIcon /></span>
                <span>Jadwal Salat</span>
              </button>
              <button type="button" className="quick-item" onClick={openLastRead}>
                <span className="quick-icon"><BookIcon /></span>
                <span>{lastRead ? "Lanjut Baca" : "Mulai Baca"}</span>
              </button>
              <button type="button" className="quick-item" onClick={() => setTab("settings")}>
                <span className="quick-icon"><SettingsIcon /></span>
                <span>Pengaturan</span>
              </button>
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
            tajweedEnabled={settings.tajweedEnabled}
            onTajweedChange={(tajweedEnabled) => update({ tajweedEnabled })}
            openTarget={openTarget}
            onOpenTargetDone={() => setOpenTarget(null)}
            onLastReadChange={() => void refreshLastRead()}
          />
        ) : tab === "salat" ? (
          <section className="page" aria-label="Jadwal salat">
            <div className="home-head">
              <p className="home-date">
                {formatDateID(now)}
                {prayerDay?.hijriLabel ? ` · ${prayerDay.hijriLabel}` : ""}
              </p>
              <h1 className="page-title salat-title">Jadwal Salat</h1>
            </div>

            {upcoming ? (
              <div className="next-prayer-card next-prayer-static">
                <span className="next-prayer-label">
                  <ClockIcon /> Berikutnya{prayerDay ? ` · ${prayerDay.city}` : ""}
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

            <div className="card prayer-list-card">
              {prayerLoading ? (
                <p className="card-text">Memuat jadwal dari Aladhan...</p>
              ) : prayerError ? (
                <>
                  <p className="card-text">{prayerError}</p>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => void loadPrayer(settings.prayerCity, settings.prayerCountry, true)}
                  >
                    Coba lagi
                  </button>
                </>
              ) : prayerDay ? (
                prayerDay.times.map((time) => {
                  const isNext = upcoming?.label === time.label && !upcoming.tomorrow;
                  return (
                    <div key={time.key} className={`prayer-row${isNext ? " prayer-row-next" : ""}`}>
                      <span>{time.label}</span>
                      <span className="prayer-time">{time.time.replace(":", ".")}</span>
                    </div>
                  );
                })
              ) : null}
            </div>

            <div className="card">
              <h2 className="card-title">Kota</h2>
              <p className="card-text">
                Jadwal dihitung Aladhan dengan metode Kementerian Agama Republik
                Indonesia. Ganti kota kalau kamu lagi di tempat lain.
              </p>
              <input
                className="text-input"
                value={cityDraft}
                onChange={(event) => setCityDraft(event.target.value)}
                placeholder="Nama kota, contohnya Binjai"
                autoCapitalize="words"
                aria-label="Nama kota"
              />
              <input
                className="text-input city-country"
                value={countryDraft}
                onChange={(event) => setCountryDraft(event.target.value)}
                placeholder="Negara"
                autoCapitalize="words"
                aria-label="Negara"
              />
              <button type="button" className="primary-button" onClick={saveCity}>
                Simpan kota
              </button>
            </div>
          </section>
        ) : (
          <section className="page" aria-label="Pengaturan">
            <h1 className="page-title">Pengaturan</h1>

            <div className="card">
              <h2 className="card-title">Sumber data</h2>
              <p className="card-text">
                Qurany sudah memakai proxy bawaannya, kamu tidak perlu mengisi
                apa pun. Alamat di bawah hanya untuk yang mau memakai proxy
                sendiri. Client secret Quran Foundation tinggal di Worker,
                jangan pernah ditempel di sini.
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
              <h2 className="card-title">Bacaan</h2>
              <Toggle
                label="Tajwid berwarna"
                description="Hukum tajwid di halaman baca diberi warna sesuai tanda dari data Quran Foundation. Ketuk bagian berwarna untuk penjelasannya."
                checked={settings.tajweedEnabled}
                onChange={(value) => update({ tajweedEnabled: value })}
              />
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
                verifikasi. Jadwal salat dan tanggal Hijriah dari Aladhan, metode
                Kementerian Agama Republik Indonesia.
              </p>
            </div>
          </section>
        )}
      </main>

      <nav className="bottom-nav bottom-nav-4 glass" aria-label="Navigasi utama">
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
          className={`nav-item${tab === "salat" ? " nav-active" : ""}`}
          aria-current={tab === "salat" ? "page" : undefined}
          onClick={() => setTab("salat")}
        >
          <ClockIcon />
          <span>Salat</span>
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
