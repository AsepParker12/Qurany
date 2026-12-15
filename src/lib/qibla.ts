// Hitungan kiblat lokal, tanpa internet. Arah lingkaran besar dari
// koordinat pengguna ke Ka'bah, dihitung dari utara searah jarum jam.

export const KAABA = { latitude: 21.422487, longitude: 39.826206 };

const toRad = (degrees: number) => (degrees * Math.PI) / 180;
const toDeg = (radians: number) => (radians * 180) / Math.PI;

export function normalizeDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

// Selisih sudut terpendek dari heading ke target, -180 sampai 180.
// Positif berarti target di sebelah kanan, belok kanan.
export function relativeAngle(target: number, heading: number): number {
  return ((normalizeDegrees(target - heading) + 540) % 360) - 180;
}

export function qiblaBearing(latitude: number, longitude: number): number {
  const phi1 = toRad(latitude);
  const phi2 = toRad(KAABA.latitude);
  const deltaLambda = toRad(KAABA.longitude - longitude);
  const y = Math.sin(deltaLambda);
  const x =
    Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(deltaLambda);
  return normalizeDegrees(toDeg(Math.atan2(y, x)));
}

export function distanceToKaabaKm(
  latitude: number,
  longitude: number,
): number {
  const phi1 = toRad(latitude);
  const phi2 = toRad(KAABA.latitude);
  const deltaPhi = toRad(KAABA.latitude - latitude);
  const deltaLambda = toRad(KAABA.longitude - longitude);
  const a =
    Math.sin(deltaPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const DIRECTIONS = [
  "Utara",
  "Timur Laut",
  "Timur",
  "Tenggara",
  "Selatan",
  "Barat Daya",
  "Barat",
  "Barat Laut",
];

export function directionLabel(degrees: number): string {
  const index = Math.round(normalizeDegrees(degrees) / 45) % 8;
  return DIRECTIONS[index];
}

// Penghalus heading kompas: rata-rata melingkar supaya lompatan
// 359 ke 0 tidak membuat jarum berputar jauh. factor 0..1, makin
// besar makin cepat mengikuti sensor.
export function smoothHeading(
  previous: number | null,
  next: number,
  factor = 0.18,
): number {
  if (previous === null) return normalizeDegrees(next);
  const delta = relativeAngle(next, previous);
  return normalizeDegrees(previous + delta * factor);
}

export type CompassState =
  | "waiting"
  | "live"
  | "unsupported"
  | "none"
  | "denied";

// Keterangan singkat dukungan kompas, tanpa bacaan berlebih.
// Sudut kiblat tetap tampil di atasnya apa pun keadaan sensornya.
export function compassSupportLabel(state: CompassState): string {
  switch (state) {
    case "live":
      return "Kompas aktif.";
    case "unsupported":
      return "HP ini tidak mendukung kompas. Sudut kiblat tetap tampil di atas.";
    case "denied":
      return "Izin kompas ditolak. Sudut kiblat tetap tampil di atas.";
    case "none":
      return "Kompas tidak terbaca. Sudut kiblat tetap tampil di atas.";
    default:
      return "Membaca sensor...";
  }
}

export function turnLabel(bearing: number, heading: number): string {
  const diff = relativeAngle(bearing, heading);
  const abs = Math.round(Math.abs(diff));
  if (abs <= 5) return "Sudah menghadap kiblat";
  return diff > 0 ? `Putar ke Kanan ${abs}°` : `Putar ke Kiri ${abs}°`;
}

// Petunjuk untuk HP tanpa sensor kompas: dari arah utara, putar
// berapa derajat ke kiri atau kanan sampai menghadap kiblat.
export function northTurnLabel(bearing: number): string {
  const diff = relativeAngle(bearing, 0);
  const abs = Math.round(Math.abs(diff));
  if (abs <= 5) return "Dari utara lurus ke kiblat";
  return diff > 0
    ? `Dari utara putar ke kanan ${abs}°`
    : `Dari utara putar ke kiri ${abs}°`;
}
