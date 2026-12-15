import { useEffect, useRef, useState } from "react";
import type { Chapter } from "../lib/quran";
import type { LastRead } from "../lib/db";
import {
  DEFAULT_WORSHIP,
  dateKey,
  khatamProgress,
  loadWorship,
  resetTasbih,
  saveWorship,
  tapTasbih,
  tasbihReached,
  undoTasbih,
  type WorshipState,
} from "../lib/worship";

const TASBIH_TARGETS = [33, 99, 100, 0];
const KHATAM_TARGETS = [30, 60, 90];

function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // HP tanpa getar, abaikan.
  }
}

export default function Ibadah({
  chapters,
  lastRead,
  onContinueReading,
}: {
  chapters: Chapter[];
  lastRead: LastRead | null;
  onContinueReading: () => void;
}) {
  const [state, setState] = useState<WorshipState>(DEFAULT_WORSHIP);
  const [loaded, setLoaded] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [customDays, setCustomDays] = useState("");
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let active = true;
    void loadWorship().then((loadedState) => {
      if (!active) return;
      setState(loadedState);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const update = (next: WorshipState) => {
    setState(next);
    void saveWorship(next);
  };

  const { tasbih, khatam } = state;
  const reached = tasbihReached(tasbih);
  const today = dateKey(new Date());
  const todayCount = tasbih.todayDate === today ? tasbih.todayCount : 0;

  const tap = () => {
    const next = tapTasbih(stateRef.current.tasbih, new Date());
    update({ ...stateRef.current, tasbih: next });
    setConfirmReset(false);
    if (next.target > 0 && next.count === next.target) {
      vibrate([40, 60, 40]);
    } else {
      vibrate(10);
    }
  };

  const chaptersVerses = chapters.map((chapter) => chapter.verses_count);
  const progress = khatamProgress(chaptersVerses, lastRead, khatam, new Date());
  const lastReadChapter = lastRead
    ? chapters.find((chapter) => chapter.chapter_number === lastRead.chapter_id)
    : null;

  const chooseKhatamTarget = (days: number) => {
    if (!Number.isFinite(days) || days <= 0) return;
    update({
      ...stateRef.current,
      khatam: {
        targetDays: Math.min(3650, Math.floor(days)),
        startDate: dateKey(new Date()),
      },
    });
    setCustomDays("");
  };

  return (
    <>
      <div className="card">
        <h2 className="card-title">Tasbih</h2>
        <input
          className="text-input"
          value={tasbih.label}
          maxLength={80}
          onChange={(event) =>
            update({
              ...stateRef.current,
              tasbih: { ...stateRef.current.tasbih, label: event.target.value },
            })
          }
          placeholder="Tulis dzikir sendiri, boleh dikosongkan"
          aria-label="Label dzikir"
        />
        <button
          type="button"
          className={`tasbih-counter${reached ? " tasbih-reached" : ""}`}
          onClick={tap}
          aria-label={`Ketuk untuk menghitung, sekarang ${tasbih.count}`}
        >
          <span className="tasbih-label">{tasbih.label.trim() || "Tasbih"}</span>
          <span className="tasbih-count">{tasbih.count}</span>
          <span className="tasbih-target">
            {tasbih.target > 0
              ? reached
                ? `Target ${tasbih.target} tercapai`
                : `Target ${tasbih.target}, sisa ${tasbih.target - tasbih.count}`
              : "Bebas tanpa target"}
          </span>
        </button>
        <p className="card-text">Hari ini {todayCount} ketukan.</p>
        <div className="segmented segmented-4 glass" role="tablist" aria-label="Target tasbih">
          {TASBIH_TARGETS.map((target) => (
            <button
              key={target}
              type="button"
              role="tab"
              aria-selected={tasbih.target === target}
              className={`segmented-item${tasbih.target === target ? " segmented-active" : ""}`}
              onClick={() =>
                update({
                  ...stateRef.current,
                  tasbih: { ...stateRef.current.tasbih, target },
                })
              }
            >
              {target === 0 ? "Bebas" : target}
            </button>
          ))}
        </div>
        <div className="adhan-actions">
          <button
            type="button"
            className="secondary-button"
            disabled={tasbih.count === 0}
            onClick={() =>
              update({
                ...stateRef.current,
                tasbih: undoTasbih(stateRef.current.tasbih, new Date()),
              })
            }
          >
            Mundur 1
          </button>
          {confirmReset ? (
            <>
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  update({
                    ...stateRef.current,
                    tasbih: resetTasbih(stateRef.current.tasbih),
                  });
                  setConfirmReset(false);
                }}
              >
                Ya, ulang dari awal
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setConfirmReset(false)}
              >
                Batal
              </button>
            </>
          ) : (
            <button
              type="button"
              className="secondary-button"
              disabled={tasbih.count === 0}
              onClick={() => setConfirmReset(true)}
            >
              Ulang dari awal
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">Khatam</h2>
        {chapters.length !== 114 ? (
          <p className="card-text">Memuat data surah...</p>
        ) : (
          <>
            <p className="card-text">
              {lastRead
                ? `Sudah sampai ${lastReadChapter?.name_simple ?? `Surah ${lastRead.chapter_id}`} ayat ${lastRead.verse_number}, dari tanda terakhir dibaca yang kamu tandai sendiri.`
                : "Belum ada tanda terakhir dibaca. Tandai ayat terakhir yang kamu baca di halaman baca, progres khatam dihitung dari tanda itu."}
            </p>
            <div
              className="khatam-bar"
              role="progressbar"
              aria-valuenow={Math.round(progress.percent)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progres khatam"
            >
              <span style={{ width: `${progress.percent}%` }} />
            </div>
            <p className="card-text">
              {progress.percent}% dari 6.236 ayat, sisa{" "}
              {progress.remainingVerses.toLocaleString("id-ID")} ayat.
            </p>
            {khatam.targetDays > 0 && progress.versesPerDay !== null ? (
              <p className="card-text">
                {progress.remainingVerses === 0
                  ? "Khatam selesai. Alhamdulillah."
                  : progress.overdue
                    ? `Target ${khatam.targetDays} hari sudah lewat, sisa ${progress.remainingVerses.toLocaleString("id-ID")} ayat. Pilih target baru di bawah bila mau mulai lagi.`
                    : `Target ${khatam.targetDays} hari, sisa ${progress.remainingDays} hari, baca sekitar ${progress.versesPerDay} ayat per hari biar selesai tepat waktu.`}
              </p>
            ) : (
              <p className="card-text">Pilih target khatam di bawah.</p>
            )}
            <div className="segmented segmented-3 glass" role="tablist" aria-label="Target khatam">
              {KHATAM_TARGETS.map((days) => (
                <button
                  key={days}
                  type="button"
                  role="tab"
                  aria-selected={khatam.targetDays === days}
                  className={`segmented-item${khatam.targetDays === days ? " segmented-active" : ""}`}
                  onClick={() => chooseKhatamTarget(days)}
                >
                  {days} hari
                </button>
              ))}
            </div>
            <div className="khatam-custom">
              <input
                className="text-input"
                value={customDays}
                inputMode="numeric"
                onChange={(event) =>
                  setCustomDays(event.target.value.replace(/[^0-9]/g, ""))
                }
                placeholder="Target sendiri, misalnya 45"
                aria-label="Target khatam dalam hari"
              />
              <button
                type="button"
                className="secondary-button"
                disabled={!customDays}
                onClick={() => chooseKhatamTarget(Number(customDays))}
              >
                Pakai
              </button>
            </div>
            <p className="card-text">
              Memilih target memulai hitungan hari dari hari ini. Progres
              ayatnya tetap dari tanda terakhir dibaca.
            </p>
            <button
              type="button"
              className="primary-button"
              onClick={onContinueReading}
            >
              {lastRead ? "Lanjut baca" : "Mulai baca"}
            </button>
          </>
        )}
        {!loaded ? <p className="card-text">Memuat simpanan tasbih...</p> : null}
      </div>
    </>
  );
}
