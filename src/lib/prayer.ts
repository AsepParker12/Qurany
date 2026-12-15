// Jadwal salat dari Aladhan, metode Kementerian Agama RI (method=20),
// sesuai brief. Tidak ada jam yang dikarang di file ini: kalau Aladhan
// tidak menjawab, pemanggil menampilkan keadaan error apa adanya.

export interface PrayerTime {
  key: string;
  label: string;
  time: string; // "HH:MM" apa adanya dari Aladhan
}

export interface PrayerDay {
  dateKey: string; // YYYY-MM-DD waktu perangkat
  city: string;
  country: string;
  hijriLabel: string | null;
  times: PrayerTime[];
  // Koordinat wilayah dari meta Aladhan, untuk arah kiblat.
  latitude: number | null;
  longitude: number | null;
}

const ORDER: { key: string; label: string }[] = [
  { key: "Imsak", label: "Imsak" },
  { key: "Fajr", label: "Subuh" },
  { key: "Sunrise", label: "Terbit" },
  { key: "Dhuhr", label: "Zuhur" },
  { key: "Asr", label: "Asar" },
  { key: "Maghrib", label: "Magrib" },
  { key: "Isha", label: "Isya" },
];

// Salat wajib saja untuk hitung mundur di Beranda, Terbit bukan salat.
const OBLIGATORY = new Set(["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"]);

export function dateKeyOf(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function aladhanDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${d}-${m}-${y}`;
}

interface AladhanResponse {
  code?: number;
  data?: {
    timings?: Record<string, string>;
    meta?: { latitude?: number; longitude?: number };
    date?: {
      hijri?: {
        day?: string;
        month?: { en?: string };
        year?: string;
      };
    };
  };
}

export function parsePrayerDay(
  payload: AladhanResponse,
  city: string,
  country: string,
  date: Date,
): PrayerDay {
  const timings = payload.data?.timings;
  if (!timings) {
    throw new Error("Aladhan tidak mengirim jadwal. Cek nama kota dan koneksimu.");
  }
  const times: PrayerTime[] = [];
  for (const item of ORDER) {
    const raw = timings[item.key];
    const match = typeof raw === "string" ? raw.match(/^(\d{1,2}):(\d{2})/) : null;
    if (!match) continue;
    times.push({
      key: item.key,
      label: item.label,
      time: `${match[1].padStart(2, "0")}:${match[2]}`,
    });
  }
  if (times.length === 0) {
    throw new Error("Jadwal dari Aladhan kosong. Coba lagi nanti.");
  }
  const hijri = payload.data?.date?.hijri;
  const hijriLabel =
    hijri?.day && hijri.month?.en && hijri.year
      ? `${hijri.day} ${hijri.month.en} ${hijri.year} H`
      : null;
  const latitude =
    typeof payload.data?.meta?.latitude === "number"
      ? payload.data.meta.latitude
      : null;
  const longitude =
    typeof payload.data?.meta?.longitude === "number"
      ? payload.data.meta.longitude
      : null;
  return {
    dateKey: dateKeyOf(date),
    city,
    country,
    hijriLabel,
    times,
    latitude,
    longitude,
  };
}

const CACHE_KEY = "qurany.prayer.v1";

function cacheKeyFor(city: string, country: string, date: Date): string {
  return `${CACHE_KEY}.${dateKeyOf(date)}.${city.toLowerCase()}.${country.toLowerCase()}`;
}

function readCache(city: string, country: string, date: Date): PrayerDay | null {
  try {
    const raw = window.localStorage.getItem(cacheKeyFor(city, country, date));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PrayerDay;
    if (
      parsed.dateKey === dateKeyOf(date) &&
      parsed.city.toLowerCase() === city.toLowerCase() &&
      parsed.country.toLowerCase() === country.toLowerCase() &&
      Array.isArray(parsed.times) &&
      parsed.times.some((time) => time.key === "Imsak") &&
      typeof parsed.latitude === "number" &&
      typeof parsed.longitude === "number"
    ) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

export async function fetchPrayerDay(
  city: string,
  country: string,
  date: Date,
  force = false,
): Promise<PrayerDay> {
  const cleanCity = city.trim();
  const cleanCountry = country.trim() || "Indonesia";
  if (!cleanCity) {
    throw new Error("Isi nama kota dulu di menu Salat.");
  }
  if (!force) {
    const cached = readCache(cleanCity, cleanCountry, date);
    if (cached) return cached;
  }
  const url =
    `https://api.aladhan.com/v1/timingsByCity/${aladhanDate(date)}` +
    `?city=${encodeURIComponent(cleanCity)}` +
    `&country=${encodeURIComponent(cleanCountry)}&method=20`;
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error("Tidak bisa menghubungi Aladhan. Cek koneksi internetmu.");
  }
  if (!response.ok) {
    throw new Error(
      `Aladhan menjawab ${response.status}. Cek ejaan kota "${cleanCity}".`,
    );
  }
  const payload = (await response.json()) as AladhanResponse;
  const day = parsePrayerDay(payload, cleanCity, cleanCountry, date);
  try {
    window.localStorage.setItem(
      cacheKeyFor(cleanCity, cleanCountry, date),
      JSON.stringify(day),
    );
  } catch {
    // Cache gagal bukan masalah, jadwal tetap ditampilkan.
  }
  return day;
}

export interface NextPrayer {
  label: string;
  time: string;
  at: Date;
  tomorrow: boolean;
}

export function nextPrayer(day: PrayerDay, now: Date): NextPrayer | null {
  const obligatory = day.times.filter((time) => OBLIGATORY.has(time.key));
  for (const time of obligatory) {
    const [hour, minute] = time.time.split(":").map(Number);
    const at = new Date(now);
    at.setHours(hour, minute, 0, 0);
    if (at.getTime() > now.getTime()) {
      return { label: time.label, time: time.time, at, tomorrow: false };
    }
  }
  const first = obligatory[0];
  if (!first) return null;
  const [hour, minute] = first.time.split(":").map(Number);
  const at = new Date(now);
  at.setDate(at.getDate() + 1);
  at.setHours(hour, minute, 0, 0);
  return { label: first.label, time: first.time, at, tomorrow: true };
}

export function countdownLabel(next: NextPrayer, now: Date): string {
  const diffMs = next.at.getTime() - now.getTime();
  const totalMinutes = Math.max(0, Math.round(diffMs / 60000));
  if (totalMinutes < 1) return "sekarang";
  if (totalMinutes < 60) return `${totalMinutes} menit lagi`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes === 0
    ? `${hours} jam lagi`
    : `${hours} jam ${minutes} menit lagi`;
}

export async function fetchPrayerDayByCoords(
  latitude: number,
  longitude: number,
  label: string,
  date: Date,
  force = false,
): Promise<PrayerDay> {
  const city = label.trim() || "Lokasi saya";
  if (!force) {
    const cached = readCache(city, "Indonesia", date);
    if (cached) return cached;
  }
  const url =
    `https://api.aladhan.com/v1/timings/${aladhanDate(date)}` +
    `?latitude=${latitude}&longitude=${longitude}&method=20`;
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error("Tidak bisa menghubungi Aladhan. Cek koneksi internetmu.");
  }
  if (!response.ok) {
    throw new Error(`Aladhan menjawab ${response.status} untuk lokasimu.`);
  }
  const payload = (await response.json()) as AladhanResponse;
  const day = parsePrayerDay(payload, city, "Indonesia", date);
  try {
    window.localStorage.setItem(
      cacheKeyFor(city, "Indonesia", date),
      JSON.stringify(day),
    );
  } catch {
    // Cache gagal bukan masalah, jadwal tetap ditampilkan.
  }
  return day;
}

// Nama kota dari koordinat lewat BigDataCloud, gratis tanpa kunci.
// Gagal apa pun mengembalikan null, pemanggil menampilkan "Lokasi saya".
export async function reverseGeocodeCity(
  latitude: number,
  longitude: number,
): Promise<string | null> {
  try {
    const response = await fetch(
      "https://api.bigdatacloud.net/data/reverse-geocode-client" +
        `?latitude=${latitude}&longitude=${longitude}&localityLanguage=id`,
    );
    if (!response.ok) return null;
    const data = (await response.json()) as {
      city?: string;
      locality?: string;
      principalSubdivision?: string;
    };
    const name = data.city || data.locality || data.principalSubdivision;
    return name?.trim() ? name.trim() : null;
  } catch {
    return null;
  }
}

// Jadwal beberapa hari ke depan untuk alarm azan, supaya alarm tidak
// putus kalau aplikasi lama tidak dibuka. Hari yang gagal dimuat
// dilewati, bukan mengarang jam.
export async function fetchPrayerRange(
  location:
    | { kind: "city"; city: string; country: string }
    | { kind: "coords"; latitude: number; longitude: number; label: string },
  days: number,
  from: Date = new Date(),
): Promise<PrayerDay[]> {
  const dates = Array.from({ length: days }, (_, offset) => {
    const date = new Date(from);
    date.setDate(date.getDate() + offset);
    return date;
  });
  const results = await Promise.allSettled(
    dates.map((date) =>
      location.kind === "city"
        ? fetchPrayerDay(location.city, location.country, date)
        : fetchPrayerDayByCoords(
            location.latitude,
            location.longitude,
            location.label,
            date,
          ),
    ),
  );
  return results
    .filter(
      (result): result is PromiseFulfilledResult<PrayerDay> =>
        result.status === "fulfilled",
    )
    .map((result) => result.value);
}
