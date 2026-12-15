import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_WORSHIP,
  dateKey,
  loadWorship,
  resetTasbih,
  saveWorship,
  tapTasbih,
  tasbihReached,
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

// Tasbih saja. Khatam pindah ringkas ke kanan judul Al-Qur'an
// (KhatamCompact), halaman khatam dihapus atas perintah Yaff.
export default function Ibadah() {
  const [state, setState] = useState<WorshipState>(DEFAULT_WORSHIP);
  const [confirmReset, setConfirmReset] = useState(false);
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

    </>
  );
}
