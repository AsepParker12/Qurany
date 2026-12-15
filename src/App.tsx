import { App as CapacitorApp } from "@capacitor/app";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type UIEvent,
} from "react";
import Quran, { type ReaderTarget } from "./features/Quran";
import Qibla from "./features/Qibla";
import Ibadah from "./features/Ibadah";
import { RECITERS } from "./lib/audio";
import { IZHAR_NOTE, TAJWEED_RULE_INFO } from "./lib/tajweed";
import {
  getBookmarkList,
  getChapters,
  getLastRead,
  type BookmarkEntry,
  type LastRead,
} from "./lib/db";
import type { Chapter } from "./lib/quran";
import {
  countdownLabel,
  fetchPrayerDay,
  fetchPrayerDayByCoords,
  fetchPrayerMonth,
  fetchPrayerRange,
  nextPrayer,
  reverseGeocodeCity,
  timezoneLabel,
  type PrayerDay,
  type PrayerLocation,
} from "./lib/prayer";
import { filterProvinces } from "./lib/provinces";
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
import {
  clearLegacyUiState,
  createInitialUiState,
  updateUiState,
  type UiState,
} from "./lib/uiState";

type Tab = "home" | "quran" | "salat" | "settings";
const TABS: Tab[] = ["home", "quran", "salat", "settings"];

const APP_VERSION = "0.18.0";

function LogoMark() {
  return (
    <span className="logo-mark" aria-hidden="true">
      <img src="/assets/logo.png" alt="" />
    </span>
  );
}

function Wordmark() {
  return (
    <span className="wordmark" aria-label="Alqurany">
      Alquran<span className="wordmark-y">y</span>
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

function TasbihIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="5" r="2.4" fill="currentColor" />
      <circle cx="18.1" cy="8.5" r="2.4" fill="currentColor" />
      <circle cx="18.1" cy="15.5" r="2.4" fill="currentColor" />
      <circle cx="12" cy="19" r="2.4" fill="currentColor" />
      <circle cx="5.9" cy="15.5" r="2.4" fill="currentColor" />
      <circle cx="5.9" cy="8.5" r="2.4" fill="currentColor" />
    </svg>
  );
}

function QiblaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="m15.5 8.5-2 5-5 2 2-5Z" fill="currentColor" />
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
  // Proses baru selalu Beranda. Posisi hanya di memori proses ini,
  // jadi keluar tanpa menghapus recent apps tetap di layar terakhir,
  // dihapus dari recent apps mulai lagi dari Beranda.
  const [tab, setTab] = useState<Tab>("home");
  const [uiState, setUiState] = useState<UiState>(() => createInitialUiState());
  const uiStateRef = useRef<UiState>(uiState);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [scrolled, setScrolled] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const [ibadahOpen, setIbadahOpen] = useState(false);
  const ibadahOpenRef = useRef(false);
  ibadahOpenRef.current = ibadahOpen;
  const [qiblaOpen, setQiblaOpen] = useState(false);
  const qiblaOpenRef = useRef(false);
  qiblaOpenRef.current = qiblaOpen;
  const [navCollapsed, setNavCollapsed] = useState(false);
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
  const [adhanMessage, setAdhanMessage] = useState<string | null>(null);
  const [adhanStopped, setAdhanStopped] = useState(false);
  const [alertDialog, setAlertDialog] = useState<{
    key: string;
    label: string;
  } | null>(null);
  const [monthOpen, setMonthOpen] = useState(false);
  const [monthOffset, setMonthOffset] = useState(0);
  const [monthDays, setMonthDays] = useState<PrayerDay[]>([]);
  const [monthLoading, setMonthLoading] = useState(false);
  const [monthError, setMonthError] = useState<string | null>(null);
  const [provinceOpen, setProvinceOpen] = useState(false);
  const [provinceQuery, setProvinceQuery] = useState("");
  const [continueOpen, setContinueOpen] = useState(false);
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
    async (latitude: number, longitude: number, label: string, force = false) => {
      setPrayerLoading(true);
      try {
        const day = await fetchPrayerDayByCoords(
          latitude,
          longitude,
          label,
          new Date(),
          force,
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
        settings.prayerLocationLabel || "Lokasi saya",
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
            label: settings.prayerLocationLabel || "Lokasi saya",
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

  // Tombol Berhenti hanya tampil pas azan benar-benar bunyi, jadi
  // status native dicek berkala selama menu Salat terbuka.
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
    if (!adhanStopped) return;
    const timer = window.setTimeout(() => setAdhanStopped(false), 2500);
    return () => window.clearTimeout(timer);
  }, [adhanStopped]);

  useEffect(() => {
    let remove: (() => Promise<void>) | undefined;
    CapacitorApp.addListener("backButton", () => {
      if (ibadahOpenRef.current) {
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

  const scrolledRef = useRef(false);
  const navCollapsedRef = useRef(false);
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
    scrolledRef.current = false;
    navCollapsedRef.current = false;
    gestureRef.current = { touching: false, lastY: 0, down: 0, up: 0 };
    setScrolled(false);
    setNavCollapsed(false);
    contentRef.current?.scrollTo({ top: 0 });
    if (tab !== "quran") setReaderOpen(false);
    if (tab !== "home") {
      setIbadahOpen(false);
      setQiblaOpen(false);
    }
  }, [tab]);

  const setNavCollapsedBoth = (value: boolean) => {
    if (navCollapsedRef.current === value) return;
    navCollapsedRef.current = value;
    setNavCollapsed(value);
  };

  // Akumulasi jarak geser pengguna. Ciut hanya sesudah geser turun
  // beneran cukup jauh dan halaman sudah turun, buka lagi sesudah
  // geser naik. Sentuhan kecil atau layout berubah tidak cukup.
  const noteUserScroll = (scrollDelta: number) => {
    if (keyboardOpenRef.current) return;
    const gesture = gestureRef.current;
    const top = contentRef.current?.scrollTop ?? 0;
    if (scrollDelta > 0) {
      gesture.down += scrollDelta;
      gesture.up = 0;
      if (gesture.down > 56 && top > 120) setNavCollapsedBoth(true);
    } else if (scrollDelta < 0) {
      gesture.up += -scrollDelta;
      gesture.down = 0;
      if (gesture.up > 24) setNavCollapsedBoth(false);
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
      setNavCollapsedBoth(false);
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
    const nextScrolled = top > 24;
    if (nextScrolled !== scrolledRef.current) {
      scrolledRef.current = nextScrolled;
      setScrolled(nextScrolled);
    }
    if (top < 80) setNavCollapsedBoth(false);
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

  const prayerLocation: PrayerLocation | null = !hasPrayerLocation
    ? null
    : settings.prayerUseLocation &&
        settings.prayerLatitude !== null &&
        settings.prayerLongitude !== null
      ? {
          kind: "coords",
          latitude: settings.prayerLatitude,
          longitude: settings.prayerLongitude,
          label: settings.prayerLocationLabel || "Lokasi saya",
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

  const openQuranMode = (mode: "surah" | "juz" | "halaman") => {
    setContinueOpen(false);
    updateUi({ listMode: mode });
    setTab("quran");
  };

  const openBookmarkDialog = () => {
    setContinueOpen(false);
    setBookmarkDialogOpen(true);
    void getBookmarkList(null)
      .then(setHomeBookmarks)
      .catch(() => setHomeBookmarks([]));
  };

  const saveCity = () => {
    const city = cityDraft.trim();
    const country = countryDraft.trim() || "Indonesia";
    if (!city) {
      setPrayerError("Isi nama wilayah dulu.");
      return;
    }
    update({ prayerCity: city, prayerCountry: country, prayerUseLocation: false });
    setLocationMessage(null);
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
        const cityName =
          position.label.trim() ||
          (await reverseGeocodeCity(latitude, longitude));
        const label =
          cityName ??
          `Lokasi saya (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`;
        update({
          prayerUseLocation: true,
          prayerLatitude: latitude,
          prayerLongitude: longitude,
          prayerLocationLabel: label,
        });
        setLocationMessage(null);
        void loadPrayerCoords(latitude, longitude, label, true);
      } catch (err) {
        setLocationMessage(
          err instanceof Error
            ? err.message
            : "Lokasi tidak terbaca. Coba lagi, atau isi manual.",
        );
      } finally {
        setLocationBusy(false);
      }
    })();
  };

  const handleOpenTargetDone = useCallback(() => setOpenTarget(null), []);
  const handleQuranLastReadChange = useCallback(() => {
    void refreshLastRead();
  }, [refreshLastRead]);
  const handleMarkReadDone = useCallback(() => {
    void refreshLastRead();
    setTab("home");
  }, [refreshLastRead]);

  return (
    <div className="app">
      <div className="backdrop" aria-hidden="true" />

      <header
        className={`header${tab !== "home" ? " header-compact" : ""}${
          readerOpen ? " header-hidden" : ""
        }${scrolled ? " header-shrunk" : ""}`}
        aria-hidden={readerOpen}
      >
        <span className="header-bg glass" aria-hidden="true" />
        <span className="header-inner">
          <LogoMark />
          <Wordmark />
        </span>
      </header>

      <main
        ref={contentRef}
        className={`content${readerOpen ? " content-reader" : ""}`}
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
        {tab === "home" && ibadahOpen ? (
          <section className="page" aria-label="Tasbih">
            <div className="home-head">
              <h1 className="page-title salat-title">Tasbih</h1>
            </div>
            <Ibadah />
            <button
              type="button"
              className="secondary-button"
              onClick={() => setIbadahOpen(false)}
            >
              Kembali ke Beranda
            </button>
          </section>
        ) : tab === "home" && qiblaOpen ? (
          <section className="page" aria-label="Kiblat">
            <div className="home-head">
              <h1 className="page-title salat-title">Kiblat</h1>
            </div>
            <div className="card">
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
                  label={settings.prayerLocationLabel || "lokasi saya"}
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
                  Koordinat {settings.prayerCity} belum terbaca. Buka menu
                  Salat, lalu kembali ke sini.
                </p>
              )}
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setQiblaOpen(false)}
            >
              Kembali ke Beranda
            </button>
          </section>
        ) : tab === "home" ? (
          <section className="page" aria-label="Beranda">
            <div className="home-head">
              <p className="home-date">
                {formatDateID(now)}
                {prayerDay?.hijriLabel ? ` · ${prayerDay.hijriLabel}` : ""}
              </p>
              <p className="greeting">Assalamu'alaikum</p>
              <p className="greeting-sub">Semoga harimu penuh berkah</p>
            </div>

            <button
              type="button"
              className="next-prayer-card"
              onClick={() => setTab("salat")}
              aria-label="Buka jadwal salat lengkap"
            >
              <span className="next-prayer-label">
                <ClockIcon /> Salat berikutnya
                {prayerDay ? ` · ${prayerDay.city}${timezoneLabel(prayerDay.timezone, now) ? ` · ${timezoneLabel(prayerDay.timezone, now)}` : ""}` : ""}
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
                  {!settingsLoaded || prayerLoading
                    ? "Memuat jadwal dari Aladhan..."
                    : !hasPrayerLocation
                      ? "Pilih lokasi saya atau isi wilayah manual dulu."
                      : (prayerError ?? "Jadwal belum tersedia. Ketuk untuk mengatur kota.")}
                </span>
              )}
              <span className="next-prayer-chevron" aria-hidden="true">
                <ChevronIcon />
              </span>
            </button>

            {lastRead ? (
              <button type="button" className="card continue-card" onClick={() => setContinueOpen(true)}>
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
                  <span className="continue-label">Terakhir baca</span>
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
                <h2 className="card-title">Terakhir baca</h2>
                <p className="card-text">Belum ada bacaan terakhir</p>
                <button type="button" className="primary-button" onClick={() => setTab("quran")}>
                  Buka Al-Qur'an
                </button>
              </div>
            )}

            <div className="home-pills">
              <button
                type="button"
                className="home-pill"
                onClick={() => setContinueOpen(true)}
              >
                <BookIcon /> Terakhir Baca
              </button>
              <button
                type="button"
                className="home-pill"
                onClick={() => {
                  setIbadahOpen(true);
                  void refreshLastRead();
                }}
              >
                <TasbihIcon /> Digital Tasbih
              </button>
            </div>

            <h2 className="section-title">Akses cepat</h2>
            <div className="home-tiles">
              <button type="button" className="home-tile home-tile-big tile-a" onClick={() => setTab("quran")}>
                <span className="home-tile-icon"><BookIcon /></span>
                <span>Al-Qur'an</span>
              </button>
              <button type="button" className="home-tile home-tile-big tile-b" onClick={() => setTab("salat")}>
                <span className="home-tile-icon"><ClockIcon /></span>
                <span>Jadwal Salat</span>
              </button>
              <button type="button" className="home-tile home-tile-big tile-c" onClick={() => setQiblaOpen(true)}>
                <span className="home-tile-icon"><QiblaIcon /></span>
                <span>Kiblat</span>
              </button>
              <div className="home-tile-stack">
                <button
                  type="button"
                  className="home-tile home-tile-small tile-d"
                  onClick={() => {
                    setIbadahOpen(true);
                    void refreshLastRead();
                  }}
                >
                  <span className="home-tile-icon"><TasbihIcon /></span>
                  <span>Tasbih</span>
                </button>
                <button type="button" className="home-tile home-tile-small tile-e" onClick={() => setTab("settings")}>
                  <span className="home-tile-icon"><SettingsIcon /></span>
                  <span>Pengaturan</span>
                </button>
              </div>
            </div>

            {continueOpen ? (
              <div
                className="dialog-backdrop"
                role="dialog"
                aria-modal="true"
                aria-label="Lanjut Membaca"
                onClick={() => setContinueOpen(false)}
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
                  {lastRead ? (
                    <button
                      type="button"
                      className="primary-button dialog-continue"
                      onClick={() => {
                        setContinueOpen(false);
                        openLastRead();
                      }}
                    >
                      Lanjut baca
                    </button>
                  ) : null}
                  <div className="dialog-actions">
                    <button type="button" className="dialog-close" onClick={openBookmarkDialog}>
                      Riwayat
                    </button>
                    <button
                      type="button"
                      className="dialog-close"
                      onClick={() => setContinueOpen(false)}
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
        ) : tab === "quran" ? (
          <Quran
            reciterId={settings.reciterId}
            tajweedEnabled={settings.tajweedEnabled}
            arabicFontSize={settings.arabicFontSize}
            translationFontSize={settings.translationFontSize}
            showTranslation={settings.showTranslation}
            onReaderOpenChange={setReaderOpen}
            openTarget={openTarget}
            onOpenTargetDone={handleOpenTargetDone}
            onLastReadChange={handleQuranLastReadChange}
            onMarkReadDone={handleMarkReadDone}
            initialListMode={uiState.listMode}
            initialReader={uiState.reader}
            onPositionChange={updateUi}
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
                  <ClockIcon /> Berikutnya{prayerDay ? ` · ${prayerDay.city}${timezoneLabel(prayerDay.timezone, now) ? ` · ${timezoneLabel(prayerDay.timezone, now)}` : ""}` : ""}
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
              {!settingsLoaded || prayerLoading ? (
                <p className="card-text">Memuat jadwal dari Aladhan...</p>
              ) : !hasPrayerLocation ? (
                <p className="card-text">
                  Jadwal belum tampil. Gunakan lokasi saya, atau isi wilayah
                  manual di bawah.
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
                            settings.prayerLocationLabel || "Lokasi saya",
                            true,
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


            <button
              type="button"
              className="secondary-button month-open"
              disabled={!hasPrayerLocation}
              aria-expanded={monthOpen}
              onClick={() => setMonthOpen((value) => !value)}
            >
              {monthOpen ? "Tutup jadwal bulanan" : "Jadwal bulanan"}
            </button>

            {monthOpen && hasPrayerLocation ? (
              <div className="card month-card">
                <div className="month-head">
                  <button
                    type="button"
                    className="month-nav"
                    onClick={() => setMonthOffset((value) => value - 1)}
                  >
                    ‹ Bulan Lalu
                  </button>
                  <h2 className="card-title month-title">
                    {new Intl.DateTimeFormat("id-ID", {
                      month: "long",
                      year: "numeric",
                    }).format(
                      new Date(now.getFullYear(), now.getMonth() + monthOffset, 1),
                    )}
                  </h2>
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
                  <div className="month-scroll">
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
                            day.times
                              .find((time) => time.key === key)
                              ?.time.replace(":", ".") ?? "-";
                          return (
                            <tr key={day.dateKey} className={isToday ? "month-today" : ""}>
                              <td>
                                {new Intl.DateTimeFormat("id-ID", {
                                  weekday: "short",
                                  day: "2-digit",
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
                  </div>
                )}
              </div>
            ) : null}

            <div className="card">
              <h2 className="card-title">Notifikasi azan</h2>
              {!hasPrayerLocation ? (
                <p className="card-text">Pilih wilayah dulu di bawah.</p>
              ) : !adhanNative.isAvailable() ? (
                <p className="card-text">Hanya di aplikasi Android.</p>
              ) : (
                <>
                  <p className="card-text adhan-status" role="status">
                    {adhanStatus?.notificationsGranted &&
                    adhanStatus.exactAlarmGranted
                      ? "Aktif"
                      : "Tidak aktif"}
                  </p>
                  {adhanStatus && !adhanStatus.notificationsGranted ? (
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
                  {adhanStatus && !adhanStatus.exactAlarmGranted ? (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => void adhanNative.openExactAlarmSettings()}
                    >
                      Izinkan alarm tepat waktu
                    </button>
                  ) : null}
                  <div className="adhan-actions">
                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => {
                        setAdhanMessage(null);
                        setAdhanStopped(false);
                        void adhanNative
                          .requestNotifications()
                          .then(() => adhanNative.test(true))
                          .then(() => adhanNative.getStatus().then(setAdhanStatus))
                          .catch((err: unknown) =>
                            setAdhanMessage(
                              err instanceof Error ? err.message : "Tes azan gagal.",
                            ),
                          );
                      }}
                    >
                      Tes azan Subuh
                    </button>
                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => {
                        setAdhanMessage(null);
                        setAdhanStopped(false);
                        void adhanNative
                          .requestNotifications()
                          .then(() => adhanNative.test(false))
                          .then(() => adhanNative.getStatus().then(setAdhanStatus))
                          .catch((err: unknown) =>
                            setAdhanMessage(
                              err instanceof Error ? err.message : "Tes azan gagal.",
                            ),
                          );
                      }}
                    >
                      Tes azan biasa
                    </button>
                  </div>
                  {adhanStatus?.playing ? (
                    <button
                      type="button"
                      className="primary-button adhan-stop"
                      onClick={() => {
                        void adhanNative.stop().then((wasPlaying) => {
                          setAdhanStatus((prev) =>
                            prev ? { ...prev, playing: false, playingLabel: "" } : prev,
                          );
                          if (wasPlaying) setAdhanStopped(true);
                        });
                      }}
                    >
                      Berhenti
                    </button>
                  ) : adhanStopped ? (
                    <p className="card-text adhan-stopped" role="status">
                      Azan berhenti.
                    </p>
                  ) : null}
                  {adhanMessage ? (
                    <p className="card-text" role="status">
                      {adhanMessage}
                    </p>
                  ) : null}
                </>
              )}
            </div>

            <div className="card">
              <h2 className="card-title">Wilayah</h2>
              <p className="card-text">
                Pakai lokasimu, atau isi manual.
              </p>
              <button
                type="button"
                className="primary-button"
                disabled={locationBusy}
                onClick={useMyLocation}
              >
                {locationBusy ? "Mencari lokasi..." : "Gunakan lokasi saya"}
              </button>
              {locationMessage ? (
                <p className="card-text" role="status">
                  {locationMessage}
                </p>
              ) : null}
              <button
                type="button"
                className="secondary-button province-open"
                onClick={() => setProvinceOpen(true)}
              >
                Pilih Provinsi
              </button>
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
                onChange={(event) => setCountryDraft(event.target.value)}
                placeholder="Negara, misalnya Arab Saudi"
                autoCapitalize="words"
                aria-label="Negara"
              />
              <button type="button" className="primary-button" onClick={saveCity}>
                Simpan wilayah
              </button>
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

            {provinceOpen ? (
              <div
                className="dialog-backdrop"
                role="dialog"
                aria-modal="true"
                aria-label="Pilih Provinsi"
                onClick={() => setProvinceOpen(false)}
              >
                <div className="dialog-card" onClick={(event) => event.stopPropagation()}>
                  <h3 className="dialog-title">Pilih Provinsi</h3>
                  <input
                    className="text-input"
                    value={provinceQuery}
                    onChange={(event) => setProvinceQuery(event.target.value)}
                    placeholder="Cari Provinsi..."
                    aria-label="Cari Provinsi"
                  />
                  <ul className="dialog-list province-list">
                    {filterProvinces(provinceQuery).map((province) => (
                      <li key={province.name}>
                        <button
                          type="button"
                          className="dialog-list-row dialog-list-button"
                          onClick={() => {
                            setProvinceOpen(false);
                            setProvinceQuery("");
                            setCityDraft(province.capital);
                            setCountryDraft("Indonesia");
                            update({
                              prayerCity: province.capital,
                              prayerCountry: "Indonesia",
                              prayerUseLocation: false,
                            });
                            setLocationMessage(null);
                            void loadPrayer(province.capital, "Indonesia", true);
                          }}
                        >
                          <span>{province.name}</span>
                          <span className="dialog-list-end">{province.capital}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="dialog-actions">
                    <button
                      type="button"
                      className="dialog-close"
                      onClick={() => setProvinceOpen(false)}
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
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
              <h2 className="card-title">Bacaan</h2>
              <p className="card-text">Font Arab untuk ayat dan nama surah.</p>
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
              <p className="card-text">
                Qari murotal, streaming online dari EQuran.id.
              </p>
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
              <Toggle
                label="Tajwid berwarna"
                description="Warna hukum tajwid di halaman baca, ketuk bagian berwarna untuk penjelasan."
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
                    Ketuk nama hukum untuk penjelasan. Di halaman baca, ketuk
                    langsung bagian berwarna di ayat juga bisa.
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
                          {info.name}
                        </button>
                        {legendRule === rule ? (
                          <p className="card-text legend-explain">
                            {info.explanation}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <p className="card-text">{IZHAR_NOTE}</p>
                </div>
              ) : null}
              <Toggle
                label="Tampilkan arti"
                description="Matikan untuk membaca huruf Arab saja tanpa terjemahan."
                checked={settings.showTranslation}
                onChange={(showTranslation) => update({ showTranslation })}
              />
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
            </div>

            <div className="card">
              <h2 className="card-title">Aksesibilitas</h2>
              <Toggle
                label="Navigasi bawah"
                description="Matikan untuk menyembunyikan navigasi bawah. Menu tetap bisa dibuka dari Akses cepat Beranda, dan tombol Beranda muncul di menu lain."
                checked={settings.showBottomNav}
                onChange={(showBottomNav) => update({ showBottomNav })}
              />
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
              <p className="card-text">Alqurany versi {APP_VERSION}</p>
              <p className="card-text">
                Teks dan terjemahan Kementerian Agama Republik Indonesia lewat
                EQuran.id. Batas juz metadata Tanzil Project (CC BY). Jadwal
                salat dan tanggal Hijriah dari Aladhan, metode Kementerian
                Agama Republik Indonesia.
              </p>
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
            className={`nav-collapsed-button glass${navCollapsed ? " nav-collapsed-visible" : ""}`}
            onClick={() => {
              navCollapsedRef.current = false;
              setNavCollapsed(false);
            }}
            aria-label="Buka navigasi"
            aria-hidden={!navCollapsed}
            tabIndex={navCollapsed ? 0 : -1}
          >
            {tab === "home" ? (
              <HomeIcon />
            ) : tab === "quran" ? (
              <BookIcon />
            ) : tab === "salat" ? (
              <ClockIcon />
            ) : (
              <SettingsIcon />
            )}
          </button>
        <nav className={`bottom-nav bottom-nav-4 glass${navCollapsed ? " bottom-nav-collapsed" : ""}`} aria-label="Navigasi utama">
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
        </>
      ) : null}
    </div>
  );
}
