import { Preferences } from "@capacitor/preferences";

// Tasbih dan khatam. Preset dzikir hanya enam yang terlihat di
// video acuan Yaff, label ketik sendiri tetap bisa. Doa dan
// Asmaul Husna tidak ditambah, data JSON dari Yaff belum ada.
// Progres khatam dihitung dari tanda
// terakhir dibaca yang benar-benar ditandai pengguna, bukan tebakan.

export const TOTAL_VERSES = 6236;

// Persis yang tampil di video acuan Yaff, urutan sama.
export const TASBIH_PRESETS = [
  "Subhanallah",
  "Alhamdulillah",
  "Allahu Akbar",
  "Astaghfirullah",
  "La ilaha illallah",
  "Shalawat Nabi",
];

export interface TasbihHistoryEntry {
  label: string;
  count: number;
  date: string;
}

export interface TasbihState {
  label: string;
  count: number;
  // 0 berarti bebas tanpa target.
  target: number;
  todayCount: number;
  todayDate: string;
}

export interface KhatamState {
  // 0 berarti target belum dipilih.
  targetDays: number;
  startDate: string;
}

export interface WorshipState {
  tasbih: TasbihState;
  khatam: KhatamState;
  tasbihHistory: TasbihHistoryEntry[];
}

export const DEFAULT_WORSHIP: WorshipState = {
  tasbih: { label: "", count: 0, target: 33, todayCount: 0, todayDate: "" },
  khatam: { targetDays: 0, startDate: "" },
  tasbihHistory: [],
};

const KEY = "qurany.worship.v1";

export function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function cleanCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 0;
}

export function parseWorship(raw: string | null): WorshipState {
  if (!raw) return DEFAULT_WORSHIP;
  try {
    const parsed = JSON.parse(raw) as Partial<WorshipState>;
    const tasbih = parsed.tasbih ?? ({} as Partial<TasbihState>);
    const khatam = parsed.khatam ?? ({} as Partial<KhatamState>);
    return {
      tasbih: {
        label: typeof tasbih.label === "string" ? tasbih.label.slice(0, 80) : "",
        count: cleanCount(tasbih.count),
        target: cleanCount(tasbih.target),
        todayCount: cleanCount(tasbih.todayCount),
        todayDate: typeof tasbih.todayDate === "string" ? tasbih.todayDate : "",
      },
      khatam: {
        targetDays: Math.min(3650, cleanCount(khatam.targetDays)),
        startDate: typeof khatam.startDate === "string" ? khatam.startDate : "",
      },
      tasbihHistory: Array.isArray(parsed.tasbihHistory)
        ? parsed.tasbihHistory
            .filter(
              (entry): entry is TasbihHistoryEntry =>
                !!entry &&
                typeof entry.label === "string" &&
                cleanCount(entry.count) > 0 &&
                typeof entry.date === "string",
            )
            .slice(0, 50)
        : [],
    };
  } catch {
    return DEFAULT_WORSHIP;
  }
}

export async function loadWorship(): Promise<WorshipState> {
  try {
    const { value } = await Preferences.get({ key: KEY });
    return parseWorship(value);
  } catch {
    return parseWorship(window.localStorage.getItem(KEY));
  }
}

export async function saveWorship(state: WorshipState): Promise<void> {
  const raw = JSON.stringify(state);
  try {
    await Preferences.set({ key: KEY, value: raw });
  } catch {
    window.localStorage.setItem(KEY, raw);
  }
}

// Satu ketukan tasbih. Hitungan hari ini ikut naik dan mulai lagi
// dari nol bila tanggal sudah berganti.
export function tapTasbih(state: TasbihState, now: Date): TasbihState {
  const today = dateKey(now);
  return {
    ...state,
    count: state.count + 1,
    todayCount: state.todayDate === today ? state.todayCount + 1 : 1,
    todayDate: today,
  };
}

export function undoTasbih(state: TasbihState, now: Date): TasbihState {
  const today = dateKey(now);
  return {
    ...state,
    count: Math.max(0, state.count - 1),
    todayCount:
      state.todayDate === today ? Math.max(0, state.todayCount - 1) : 0,
    todayDate: today,
  };
}

export function resetTasbih(state: TasbihState): TasbihState {
  return { ...state, count: 0 };
}

// Sesi yang selesai (reset atau ganti preset) masuk riwayat bila
// hitungannya ada. Paling baru di atas, simpan 50 terakhir.
export function archiveTasbih(
  state: WorshipState,
  now: Date,
): WorshipState {
  if (state.tasbih.count <= 0) return state;
  const entry: TasbihHistoryEntry = {
    label: state.tasbih.label.trim() || "Tasbih",
    count: state.tasbih.count,
    date: dateKey(now),
  };
  return {
    ...state,
    tasbihHistory: [entry, ...state.tasbihHistory].slice(0, 50),
  };
}

export function tasbihReached(state: TasbihState): boolean {
  return state.target > 0 && state.count >= state.target;
}

export interface KhatamProgress {
  readVerses: number;
  remainingVerses: number;
  percent: number;
  remainingDays: number | null;
  versesPerDay: number | null;
  overdue: boolean;
  finishDate: string | null;
}

// chaptersVerses: jumlah ayat tiap surah urut 1 sampai 114 dari data
// bundel. lastRead null berarti belum ada tanda, progres nol.
export function khatamProgress(
  chaptersVerses: number[],
  lastRead: { chapter_id: number; verse_number: number } | null,
  khatam: KhatamState,
  now: Date,
): KhatamProgress {
  let readVerses = 0;
  if (lastRead && chaptersVerses.length === 114) {
    const before = chaptersVerses
      .slice(0, Math.max(0, lastRead.chapter_id - 1))
      .reduce((sum, count) => sum + count, 0);
    readVerses = Math.min(TOTAL_VERSES, before + lastRead.verse_number);
  }
  const remainingVerses = TOTAL_VERSES - readVerses;
  const percent = Math.round((readVerses / TOTAL_VERSES) * 1000) / 10;

  if (khatam.targetDays <= 0 || !khatam.startDate) {
    return {
      readVerses,
      remainingVerses,
      percent,
      remainingDays: null,
      versesPerDay: null,
      overdue: false,
      finishDate: null,
    };
  }

  const start = new Date(`${khatam.startDate}T00:00:00`);
  const today = new Date(`${dateKey(now)}T00:00:00`);
  const elapsedDays = Math.max(
    0,
    Math.round((today.getTime() - start.getTime()) / 86400000),
  );
  // Hari mulai dihitung hari pertama, jadi sisa hari termasuk hari ini.
  const remainingDays = khatam.targetDays - elapsedDays;
  const overdue = remainingDays <= 0 && remainingVerses > 0;
  const finish = new Date(start);
  finish.setDate(finish.getDate() + khatam.targetDays - 1);
  return {
    readVerses,
    remainingVerses,
    percent,
    remainingDays: Math.max(0, remainingDays),
    versesPerDay:
      remainingVerses === 0
        ? 0
        : Math.ceil(remainingVerses / Math.max(1, remainingDays)),
    overdue,
    finishDate: dateKey(finish),
  };
}
