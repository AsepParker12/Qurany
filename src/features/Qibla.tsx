import { useEffect, useRef, useState } from "react";
import {
  directionLabel,
  distanceToKaabaKm,
  normalizeDegrees,
  qiblaBearing,
  relativeAngle,
  smoothHeading,
  compassSupportLabel,
  northTurnLabel,
  turnLabel,
  type CompassState,
} from "../lib/qibla";
import { compassNative } from "../lib/compassNative";

interface OrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}


// Ka'bah kecil di cincin kompas: kubus hitam pita khaki.
function KaabaMark({ x, y, counterRotation }: { x: number; y: number; counterRotation: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${counterRotation})`}>
      <circle r="17" className="qibla-kaaba-bg" />
      <g transform="translate(-9 -9) scale(0.75)">
        <path d="M12 3 21 7.5v9L12 21l-9-4.5v-9Z" fill="#0a0a0a" />
        <path d="M3 7.5 12 12l9-4.5" fill="none" stroke="#9a8a70" strokeWidth="2.4" />
        <path d="M12 12v9" fill="none" stroke="#9a8a70" strokeWidth="1.4" />
      </g>
    </g>
  );
}

const TICKS = Array.from({ length: 180 }, (_, i) => i * 2);
const CARDINALS = [
  { label: "U", angle: 0 },
  { label: "T", angle: 90 },
  { label: "S", angle: 180 },
  { label: "B", angle: 270 },
];

function polar(angleDeg: number, radius: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: 160 + radius * Math.cos(rad), y: 160 + radius * Math.sin(rad) };
}

// Kompas kiblat, menu sendiri dari Akses cepat Beranda. Di Android
// sensornya native, heading pertama datang hampir seketika.
// DeviceOrientation WebView lama kebacanya di MIUI, hanya cadangan
// untuk web. Sudut dan jarak tampil langsung tanpa menunggu sensor.
export default function Qibla({
  latitude,
  longitude,
  label,
}: {
  latitude: number;
  longitude: number;
  label: string;
}) {
  const bearing = qiblaBearing(latitude, longitude);
  const distance = Math.round(distanceToKaabaKm(latitude, longitude));
  const [heading, setHeading] = useState<number | null>(null);
  const [sensor, setSensor] = useState<CompassState>("waiting");
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [needsPermission, setNeedsPermission] = useState(false);
  const [showCalibration, setShowCalibration] = useState(false);
  const headingRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    let removeNative: (() => Promise<void>) | null = null;

    const applyHeading = (next: number) => {
      if (!active || Number.isNaN(next)) return;
      setSensor("live");
      // Heading pertama langsung tampil, jangan dihaluskan dari nol.
      if (headingRef.current === null) {
        headingRef.current = next;
        setHeading(next);
        return;
      }
      targetRef.current = next;
      if (rafRef.current === null) {
        const step = () => {
          rafRef.current = null;
          const target = targetRef.current;
          if (target === null || !active) return;
          const smoothed = smoothHeading(headingRef.current, target, 0.35);
          headingRef.current = smoothed;
          setHeading(smoothed);
          if (Math.abs(relativeAngle(target, smoothed)) > 0.4) {
            rafRef.current = window.requestAnimationFrame(step);
          }
        };
        rafRef.current = window.requestAnimationFrame(step);
      }
    };

    if (compassNative.isAvailable()) {
      void compassNative
        .start((data) => {
          setAccuracy(data.accuracy);
          applyHeading(normalizeDegrees(data.heading));
        })
        .then((result) => {
          if (!active) {
            void result.remove();
            return;
          }
          removeNative = result.remove;
          if (!result.available) setSensor("unsupported");
        })
        .catch(() => {
          if (active) setSensor("none");
        });
      // Native tidak menjawab sama sekali dalam 2 detik berarti
      // sensornya memang tidak ada, jangan menggantung.
      const timeout = window.setTimeout(() => {
        if (active && headingRef.current === null) {
          setSensor((prev) => (prev === "live" ? prev : "none"));
        }
      }, 2000);
      return () => {
        active = false;
        window.clearTimeout(timeout);
        if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
        void removeNative?.();
      };
    }

    let gotEvent = false;
    const onOrientation = (raw: Event) => {
      const event = raw as OrientationEvent;
      let next: number | null = null;
      if (typeof event.webkitCompassHeading === "number") {
        next = event.webkitCompassHeading;
        if (typeof event.webkitCompassAccuracy === "number") {
          // Samakan skala dengan akurasi native: di atas 25 derajat
          // berarti rendah.
          setAccuracy(event.webkitCompassAccuracy > 25 ? 1 : 3);
        }
      } else if (event.alpha !== null && event.alpha !== undefined) {
        next = normalizeDegrees(360 - event.alpha);
      }
      if (next === null) return;
      gotEvent = true;
      applyHeading(next);
    };
    const orientationCtor = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & {
          requestPermission?: () => Promise<string>;
        })
      | undefined;
    if (!orientationCtor) {
      setSensor("unsupported");
      return () => {
        active = false;
      };
    }
    if (typeof orientationCtor.requestPermission === "function") {
      setNeedsPermission(true);
    }
    window.addEventListener("deviceorientationabsolute", onOrientation);
    window.addEventListener("deviceorientation", onOrientation);
    const timeout = window.setTimeout(() => {
      if (!gotEvent) setSensor((prev) => (prev === "live" ? prev : "none"));
    }, 2000);
    return () => {
      active = false;
      window.removeEventListener("deviceorientationabsolute", onOrientation);
      window.removeEventListener("deviceorientation", onOrientation);
      window.clearTimeout(timeout);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const requestSensor = async () => {
    const orientationCtor = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & {
          requestPermission?: () => Promise<string>;
        })
      | undefined;
    try {
      const result = await orientationCtor?.requestPermission?.();
      if (result === "granted") {
        setNeedsPermission(false);
        setSensor("waiting");
      } else {
        setSensor("denied");
      }
    } catch {
      setSensor("denied");
    }
  };

  const aligned =
    heading !== null && Math.abs(relativeAngle(bearing, heading)) <= 5;
  // HP tanpa sensor: dial diam utara di atas, gambar petunjuk saja,
  // jarum tidak pura-pura bergerak.
  const dialRotation = heading === null ? 0 : -heading;
  const kaaba = polar(bearing, 140);
  const live = sensor === "live" && heading !== null;

  return (
    <div className="qibla">
      <div
        className={`qibla-dial${aligned ? " qibla-aligned" : ""}`}
        role="img"
        aria-label={`Arah kiblat ${Math.round(bearing)} derajat dari utara, ${directionLabel(bearing)}`}
      >
        <svg viewBox="0 0 320 320" aria-hidden="true">
          <circle cx="160" cy="160" r="150" className="qibla-face" />
          <g transform={`rotate(${dialRotation} 160 160)`}>
            {TICKS.map((angle) => {
              const long = angle % 30 === 0;
              const mid = angle % 10 === 0;
              const outer = polar(angle, 148);
              const inner = polar(angle, long ? 132 : mid ? 138 : 142);
              return (
                <line
                  key={angle}
                  x1={inner.x}
                  y1={inner.y}
                  x2={outer.x}
                  y2={outer.y}
                  className={long ? "qibla-tick qibla-tick-long" : "qibla-tick"}
                />
              );
            })}
            {CARDINALS.map(({ label: letter, angle }) => {
              const pos = polar(angle, 114);
              return (
                <text
                  key={letter}
                  x={pos.x}
                  y={pos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(${-dialRotation} ${pos.x} ${pos.y})`}
                  className={
                    letter === "U"
                      ? "qibla-cardinal qibla-cardinal-north"
                      : "qibla-cardinal"
                  }
                >
                  {letter}
                </text>
              );
            })}
            <polygon points="160,66 169,160 151,160" className="qibla-needle-north" />
            <polygon points="160,254 169,160 151,160" className="qibla-needle-south" />
            <KaabaMark x={kaaba.x} y={kaaba.y} counterRotation={-dialRotation} />
          </g>
          <circle cx="160" cy="160" r="7" className="qibla-hub" />
          <polygon points="160,0 147,20 173,20" className="qibla-pointer" />
        </svg>
      </div>

      <p className="qibla-angle">{Math.round(bearing)}°</p>
      <p className="qibla-angle-label">SUDUT KIBLAT</p>
      <p className="qibla-turn" role="status">
        {live && heading !== null
          ? turnLabel(bearing, heading)
          : northTurnLabel(bearing)}
      </p>
      <p className="card-text qibla-main">
        {label} · {directionLabel(bearing)} ·{" "}
        {distance.toLocaleString("id-ID")} km
      </p>

      {needsPermission && sensor !== "denied" && !live ? (
        <button
          type="button"
          className="primary-button"
          onClick={() => void requestSensor()}
        >
          Izinkan kompas
        </button>
      ) : (
        <p className="card-text qibla-status" role="status">
          {compassSupportLabel(sensor)}
        </p>
      )}
      {live && accuracy !== null && accuracy <= 1 && !showCalibration ? (
        <p className="card-text">Sensor kurang akurat, kalibrasi dulu.</p>
      ) : null}

      <button
        type="button"
        className="qibla-calibrate"
        disabled={!live}
        onClick={() => setShowCalibration((prev) => !prev)}
      >
        Kalibrasi Sensor
      </button>
      {showCalibration && live ? (
        <div className="qibla-calibration" role="status">
          <p className="card-text">
            Gerakkan HP membentuk angka 8 di udara.
          </p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setShowCalibration(false)}
          >
            Selesai
          </button>
        </div>
      ) : null}
    </div>
  );
}
