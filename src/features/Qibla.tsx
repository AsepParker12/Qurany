import { useEffect, useRef, useState } from "react";
import {
  directionLabel,
  distanceToKaabaKm,
  normalizeDegrees,
  qiblaBearing,
  relativeAngle,
  smoothHeading,
  turnLabel,
} from "../lib/qibla";

interface OrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

type SensorState = "waiting" | "live" | "none" | "denied";

function KaabaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3 21 7.5v9L12 21l-9-4.5v-9Z"
        fill="currentColor"
      />
      <path
        d="M3 7.5 12 12l9-4.5M12 12v9"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="1.6"
      />
    </svg>
  );
}

// Kompas kiblat. Koordinat dari wilayah tersimpan atau lokasi saya,
// sudut dihitung lokal. Sensor dibaca dari DeviceOrientation, jarum
// dihaluskan supaya tidak loncat-loncat. HP tanpa sensor kompas
// tetap dapat sudutnya, pesannya jujur.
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
  const [sensor, setSensor] = useState<SensorState>("waiting");
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [needsPermission, setNeedsPermission] = useState(false);
  const headingRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef<number | null>(null);

  useEffect(() => {
    let gotEvent = false;
    const onOrientation = (raw: Event) => {
      const event = raw as OrientationEvent;
      let next: number | null = null;
      if (typeof event.webkitCompassHeading === "number") {
        next = event.webkitCompassHeading;
        if (typeof event.webkitCompassAccuracy === "number") {
          setAccuracy(event.webkitCompassAccuracy);
        }
      } else if (event.alpha !== null && event.alpha !== undefined) {
        // alpha berlawanan arah jarum jam dari utara.
        next = normalizeDegrees(360 - event.alpha);
      }
      if (next === null || Number.isNaN(next)) return;
      gotEvent = true;
      setSensor("live");
      targetRef.current = next;
      if (rafRef.current === null) {
        const step = () => {
          rafRef.current = null;
          const target = targetRef.current;
          if (target === null) return;
          const smoothed = smoothHeading(headingRef.current, target, 0.22);
          headingRef.current = smoothed;
          setHeading(smoothed);
          if (Math.abs(relativeAngle(target, smoothed)) > 0.4) {
            rafRef.current = window.requestAnimationFrame(step);
          }
        };
        rafRef.current = window.requestAnimationFrame(step);
      }
    };
    const orientationCtor = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & {
          requestPermission?: () => Promise<string>;
        })
      | undefined;
    if (!orientationCtor) {
      setSensor("none");
      return;
    }
    if (typeof orientationCtor.requestPermission === "function") {
      setNeedsPermission(true);
    }
    window.addEventListener("deviceorientationabsolute", onOrientation);
    window.addEventListener("deviceorientation", onOrientation);
    const timeout = window.setTimeout(() => {
      if (!gotEvent) {
        setSensor((prev) => (prev === "live" ? prev : "none"));
      }
    }, 3500);
    return () => {
      window.removeEventListener("deviceorientationabsolute", onOrientation);
      window.removeEventListener("deviceorientation", onOrientation);
      window.clearTimeout(timeout);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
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
  const dialRotation = heading === null ? 0 : -heading;

  return (
    <div className="qibla">
      <div
        className={`qibla-dial${aligned ? " qibla-aligned" : ""}`}
        role="img"
        aria-label={`Arah kiblat ${Math.round(bearing)} derajat dari utara, ${directionLabel(bearing)}`}
      >
        <span className="qibla-pointer" aria-hidden="true" />
        <div
          className="qibla-ring"
          style={{ transform: `rotate(${dialRotation}deg)` }}
          aria-hidden="true"
        >
          <span className="qibla-cardinal qibla-north">U</span>
          <span className="qibla-cardinal qibla-east">T</span>
          <span className="qibla-cardinal qibla-south">S</span>
          <span className="qibla-cardinal qibla-west">B</span>
          <span
            className="qibla-marker"
            style={{
              transform: `rotate(${bearing}deg) translateY(-88px) rotate(${-bearing}deg)`,
            }}
          >
            <KaabaIcon />
          </span>
        </div>
        <span className="qibla-center" aria-hidden="true">
          {Math.round(bearing)}°
        </span>
      </div>

      <p className="card-text qibla-main">
        Kiblat dari {label}: {Math.round(bearing)}° dari utara (
        {directionLabel(bearing)}), jarak ke Ka'bah sekitar{" "}
        {distance.toLocaleString("id-ID")} km.
      </p>

      {sensor === "live" && heading !== null ? (
        <>
          <p className="card-text qibla-turn" role="status">
            {turnLabel(bearing, heading)}
          </p>
          <p className="card-text">
            HP menghadap {Math.round(heading)}° ({directionLabel(heading)}).
            {accuracy !== null && accuracy > 25
              ? " Sensor kurang akurat, kalibrasi dengan menggerakkan HP membentuk angka 8 beberapa kali, jauhkan dari magnet dan besi."
              : " Kalau jarum terasa meleset, gerakkan HP membentuk angka 8 beberapa kali untuk kalibrasi, jauhkan dari magnet dan besi."}
          </p>
        </>
      ) : needsPermission && sensor !== "denied" ? (
        <>
          <p className="card-text">
            Izinkan sensor gerak supaya kompasnya bergerak mengikuti HP.
          </p>
          <button
            type="button"
            className="primary-button"
            onClick={() => void requestSensor()}
          >
            Izinkan kompas
          </button>
        </>
      ) : sensor === "denied" ? (
        <p className="card-text">
          Izin sensor ditolak, kompas tidak bergerak. Arah kiblatnya tetap{" "}
          {Math.round(bearing)}° dari utara, hadapkan HP ke{" "}
          {directionLabel(bearing)}.
        </p>
      ) : sensor === "none" ? (
        <p className="card-text">
          Sensor kompas tidak terbaca di HP ini, jarum tidak bergerak.
          Arah kiblatnya {Math.round(bearing)}° dari utara, hadapkan HP ke{" "}
          {directionLabel(bearing)}. Coba juga gerakkan HP membentuk angka 8
          lalu buka lagi menu ini.
        </p>
      ) : (
        <p className="card-text">Membaca sensor kompas...</p>
      )}
    </div>
  );
}
