import { useEffect, useRef, useState } from "react";
import type { Chapter } from "../lib/quran";
import type { LastRead } from "../lib/db";
import {
  DEFAULT_WORSHIP,
  dateKey,
  khatamProgress,
  loadWorship,
  saveWorship,
  type WorshipState,
} from "../lib/worship";

const KHATAM_TARGETS = [30, 60, 90];

// Progres khatam ringkas di kanan judul Al-Qur'an, atas perintah
// Yaff halaman khatam sendiri dihapus. Tanpa bacaan berlebih:
// persen, sisa waktu, batang progres, pilih target.
export default function KhatamCompact({
  chapters,
  lastRead,
}: {
  chapters: Chapter[];
  lastRead: LastRead | null;
}) {
  const [state, setState] = useState<WorshipState>(DEFAULT_WORSHIP);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let active = true;
    void loadWorship().then((loaded) => {
      if (active) setState(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const progress = khatamProgress(
    chapters.map((chapter) => chapter.verses_count),
    lastRead,
    state.khatam,
    new Date(),
  );
  const { khatam } = state;

  const chooseTarget = (days: number) => {
    const next: WorshipState = {
      ...stateRef.current,
      khatam: { targetDays: days, startDate: dateKey(new Date()) },
    };
    setState(next);
    void saveWorship(next);
  };

  const timeLabel =
    progress.remainingVerses === 0
      ? "Selesai"
      : khatam.targetDays <= 0
        ? "Pilih target"
        : progress.overdue
          ? "Target lewat"
          : `${progress.remainingDays} hari lagi`;

  return (
    <div className="khatam-compact" aria-label="Progres khatam">
      <div className="khatam-compact-head">
        <span>Khatam {progress.percent}%</span>
        <span className="khatam-compact-time">{timeLabel}</span>
      </div>
      <div
        className="khatam-bar khatam-bar-compact"
        role="progressbar"
        aria-valuenow={Math.round(progress.percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progres khatam"
      >
        <span style={{ width: `${progress.percent}%` }} />
      </div>
      <div className="khatam-targets" role="tablist" aria-label="Target khatam">
        {KHATAM_TARGETS.map((days) => (
          <button
            key={days}
            type="button"
            role="tab"
            aria-selected={khatam.targetDays === days}
            className={`khatam-target${khatam.targetDays === days ? " khatam-target-active" : ""}`}
            onClick={() => chooseTarget(days)}
          >
            {days} hari
          </button>
        ))}
      </div>
      {khatam.targetDays > 0 && progress.versesPerDay !== null && progress.remainingVerses > 0 ? (
        <p className="khatam-compact-sub">
          ±{progress.versesPerDay} ayat/hari
        </p>
      ) : null}
    </div>
  );
}
