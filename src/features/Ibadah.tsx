import { useEffect, useRef, useState } from "react";
import {
  archiveTasbih,
  DEFAULT_WORSHIP,
  dateKey,
  loadWorship,
  resetTasbih,
  saveWorship,
  tapTasbih,
  tasbihReached,
  TASBIH_PRESETS,
  undoTasbih,
  type WorshipState,
} from "../lib/worship";

const TASBIH_TARGETS = [33, 99, 100, 0];

function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // HP tanpa getar, abaikan.
  }
}

function HistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4.5 12a7.5 7.5 0 1 1 2.2 5.3M4.5 12H2.8m1.7 0 1.2-3.4M12 8v4.2l3 1.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Tasbih Digital seperti video acuan Yaff: preset enam dzikir di
// atas, angka besar, tombol TAP bulat besar, RESET, riwayat.
// Label ketik sendiri di bawah enam pilihan itu. Khatam ringkas di
// kanan judul Al-Qur'an, bukan di sini.
export default function Ibadah() {
  const [state, setState] = useState<WorshipState>(DEFAULT_WORSHIP);
  const [confirmReset, setConfirmReset] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let active = true;
    void loadWorship().then((loadedState) => {
      if (!active) return;
      setState(loadedState);
    });
    return () => {
      active = false;
    };
  }, []);

  const update = (next: WorshipState) => {
    setState(next);
    void saveWorship(next);
  };

  const { tasbih } = state;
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

  const choosePreset = (preset: string) => {
    if (stateRef.current.tasbih.label === preset) return;
    const archived = archiveTasbih(stateRef.current, new Date());
    update({
      ...archived,
      tasbih: { ...resetTasbih(archived.tasbih), label: preset },
    });
    setConfirmReset(false);
  };

  const reset = () => {
    const archived = archiveTasbih(stateRef.current, new Date());
    update({ ...archived, tasbih: resetTasbih(archived.tasbih) });
    setConfirmReset(false);
  };

  return (
    <div className="card tasbih-card">
      <div className="tasbih-head">
        <h2 className="card-title">Tasbih Digital</h2>
        <button
          type="button"
          className="tasbih-history-button"
          aria-label="Riwayat Tasbih"
          onClick={() => setHistoryOpen(true)}
        >
          <HistoryIcon />
        </button>
      </div>

      <div className="tasbih-presets" role="radiogroup" aria-label="Pilih dzikir">
        {TASBIH_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            role="radio"
            aria-checked={tasbih.label === preset}
            className={`tasbih-preset${tasbih.label === preset ? " tasbih-preset-active" : ""}`}
            onClick={() => choosePreset(preset)}
          >
            {preset}
          </button>
        ))}
      </div>

      <input
        className="text-input tasbih-custom"
        value={tasbih.label}
        maxLength={80}
        onChange={(event) =>
          update({
            ...stateRef.current,
            tasbih: { ...stateRef.current.tasbih, label: event.target.value },
          })
        }
        placeholder="Atau tulis dzikir sendiri"
        aria-label="Label dzikir sendiri"
      />

      <p className={`tasbih-big-count${reached ? " tasbih-big-reached" : ""}`}>
        {tasbih.count}
      </p>
      <p className="tasbih-big-label">{tasbih.label.trim() || "Tasbih"}</p>
      <p className="card-text tasbih-target-line">
        {tasbih.target > 0
          ? reached
            ? `Target ${tasbih.target} tercapai`
            : `Target ${tasbih.target}, sisa ${tasbih.target - tasbih.count}`
          : "Bebas tanpa target"}
        {` · Hari ini ${todayCount}`}
      </p>

      <button
        type="button"
        className={`tasbih-tap${reached ? " tasbih-tap-reached" : ""}`}
        onClick={tap}
        aria-label={`Ketuk untuk menghitung, sekarang ${tasbih.count}`}
      >
        TAP
      </button>

      <div className="tasbih-actions">
        <button
          type="button"
          className="tasbih-reset"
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
            <button type="button" className="tasbih-reset tasbih-reset-confirm" onClick={reset}>
              Ya, RESET
            </button>
            <button
              type="button"
              className="tasbih-reset"
              onClick={() => setConfirmReset(false)}
            >
              Batal
            </button>
          </>
        ) : (
          <button
            type="button"
            className="tasbih-reset"
            disabled={tasbih.count === 0}
            onClick={() => setConfirmReset(true)}
          >
            ⟳ RESET
          </button>
        )}
      </div>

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


      {historyOpen ? (
        <div
          className="dialog-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Riwayat Tasbih"
          onClick={() => setHistoryOpen(false)}
        >
          <div className="dialog-card" onClick={(event) => event.stopPropagation()}>
            <h3 className="dialog-title">Riwayat Tasbih</h3>
            {state.tasbihHistory.length === 0 ? (
              <p className="card-text dialog-empty">Belum ada riwayat</p>
            ) : (
              <ul className="dialog-list">
                {state.tasbihHistory.map((entry, index) => (
                  <li key={`${entry.date}-${index}`} className="dialog-list-row">
                    <span>{entry.label}</span>
                    <span className="dialog-list-end">
                      {entry.count} · {entry.date}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="dialog-actions">
              <button
                type="button"
                className="dialog-close"
                onClick={() => setHistoryOpen(false)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
