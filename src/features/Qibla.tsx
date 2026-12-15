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
import { compassNative } from "../lib/compassNative";

interface OrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

type SensorState = "waiting" | "live" | "none" | "denied";

function KaabaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3 21 7.5v9L12 21l-9-4.5v-9Z" fill="currentColor" />
      <path
        d="M3 7.5 12 12l9-4.5M12 12v9"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="1.6"
      />
    </svg>
  );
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
  const [sensor, setSensor] = useState<SensorState>("waiting");
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [needsPermission, setNeedsPermission] = useState(false);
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
          if (!result.available) setSensor("none");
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
      setSensor("none");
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
        {label} · {Math.round(bearing)}° {directionLabel(bearing)} ·{" "}
        {distance.toLocaleString("id-ID")} km
      </p>

      {sensor === "live" && heading !== null ? (
        <>
          <p className="card-text qibla-turn" role="status">
            {turnLabel(bearing, heading)}
          </p>
          {accuracy !== null && accuracy <= 1 ? (
            <p className="card-text">Kalibrasi: gerakkan HP membentuk angka 8.</p>
          ) : null}
        </>
      ) : needsPermission && sensor !== "denied" ? (
        <button
          type="button"
          className="primary-button"
          onClick={() => void requestSensor()}
        >
          Izinkan kompas
        </button>
      ) : sensor === "denied" || sensor === "none" ? (
        <p className="card-text">
          Sensor tidak terbaca. Hadapkan HP ke {directionLabel(bearing)}.
        </p>
      ) : (
        <p className="card-text">Membaca sensor...</p>
      )}
    </div>
  );
}
