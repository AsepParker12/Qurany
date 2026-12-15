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
  // Zona waktu wilayah dari meta Aladhan, misalnya Asia/Jakarta.
  timezone: string | null;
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
    meta?: { latitude?: number; longitude?: number; timezone?: string };
    date?: {
      hijri?: {
        day?: string;
        month?: { en?: string };
        year?: string;
      };
    };
  };
}

// Nama wilayah tampil singkat: Kecamatan Binjai Barat cukup
// Binjai Barat, Kota Binjai cukup Binjai. Kata administratif di
// depan atau sesudah koma dibuang, nama daerahnya tidak diubah.
export function cleanRegionName(name: string): string {
  return name
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) =>
      part.replace(
        /^(kecamatan|kelurahan|desa|kota|kabupaten|kab\.)\s+/i,
        "",
      ),
    )
    .filter(Boolean)
    .join(", ")
    .replace(/\s+/g, " ")
    .trim();
}

// Nama bulan Hijriah dari Aladhan berbahasa Inggris, ditampilkan
// dengan ejaan Indonesia seperti kalender acuan Yaff, misalnya
// 21 Jumadil Akhir 1448 H dan 6 Rajab 1448 H. Nama yang tidak
// dikenal ditampilkan apa adanya dari Aladhan.
const HIJRI_MONTHS_ID: Record<string, string> = {
  muharram: "Muharam",
  safar: "Safar",
  "rabi al-awwal": "Rabiul Awal",
  "rabi' al-awwal": "Rabiul Awal",
  "rabi al-thani": "Rabiul Akhir",
  "rabi' al-thani": "Rabiul Akhir",
  "jumada al-awwal": "Jumadil Awal",
  "jumada al-ula": "Jumadil Awal",
  "jumada al-akhirah": "Jumadil Akhir",
  "jumada al-thani": "Jumadil Akhir",
  rajab: "Rajab",
  "sha'ban": "Syakban",
  shaban: "Syakban",
  ramadan: "Ramadan",
  shawwal: "Syawal",
  "dhu al-qa'dah": "Zulkaidah",
  "dhu al-qidah": "Zulkaidah",
  "dhu al-hijjah": "Zulhijah",
};

function hijriMonthID(en: string): string {
  return HIJRI_MONTHS_ID[en.trim().toLowerCase()] ?? en;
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
      ? `${hijri.day} ${hijriMonthID(hijri.month.en)} ${hijri.year} H`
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
    city: cleanRegionName(city) || city,
    country,
    hijriLabel,
    times,
    latitude,
    longitude,
    timezone:
      typeof payload.data?.meta?.timezone === "string"
        ? payload.data.meta.timezone
        : null,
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
      typeof parsed.longitude === "number" &&
      typeof parsed.timezone === "string"
    ) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}


// Keterangan zona waktu singkat ikut wilayah: Indonesia WIB, WITA,
// WIT, daerah lain UTC+ sekian, misalnya Mekkah UTC+3.
const INDONESIA_ZONES: Record<string, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Pontianak": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};

function zoneOffsetMinutes(timezone: string, date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") % 24,
    get("minute"),
    get("second"),
  );
  return Math.round((asUtc - date.getTime()) / 60000);
}

export function timezoneLabel(
  timezone: string | null,
  date: Date = new Date(),
): string | null {
  if (!timezone) return null;
  const indonesia = INDONESIA_ZONES[timezone];
  if (indonesia) return indonesia;
  try {
    const offsetMinutes = zoneOffsetMinutes(timezone, date);
    const sign = offsetMinutes < 0 ? "-" : "+";
    const abs = Math.abs(offsetMinutes);
    const hours = Math.floor(abs / 60);
    const minutes = abs % 60;
    return minutes === 0
      ? `UTC${sign}${hours}`
      : `UTC${sign}${hours}:${String(minutes).padStart(2, "0")}`;
  } catch {
    return null;
  }
}


// Jam jadwal adalah jam daerah wilayah itu, bukan jam HP. Wilayah
// luar negeri dari HP di Indonesia: Subuh Mekkah 05.00 UTC+3 adalah
// 09.00 WIB, hitung mundur dan alarm harus memakai saat itu.
// Tanpa zona waktu, jam dibaca sebagai jam HP seperti sebelumnya.
export function prayerInstant(
  dateKey: string,
  time: string,
  timezone: string | null,
): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  if (!timezone) return new Date(year, month - 1, day, hour, minute, 0, 0);
  try {
    const guessUtc = Date.UTC(year, month - 1, day, hour, minute);
    let instant = guessUtc - zoneOffsetMinutes(timezone, new Date(guessUtc)) * 60000;
    // Sekali lagi di saat hasil, untuk daerah yang ganti jam musim.
    instant = guessUtc - zoneOffsetMinutes(timezone, new Date(instant)) * 60000;
    return new Date(instant);
  } catch {
    return new Date(year, month - 1, day, hour, minute, 0, 0);
  }
}

function regionDateKey(timezone: string | null, date: Date): string {
  if (!timezone) return dateKeyOf(date);
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  } catch {
    return dateKeyOf(date);
  }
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
  if (obligatory.length === 0) return null;
  // Tanggal di daerah wilayah bisa beda sehari dari tanggal HP,
  // jadi calonnya dicoba beberapa tanggal di sekitar hari ini.
  const regionToday = regionDateKey(day.timezone, now);
  const candidates: { time: PrayerTime; at: Date; dateKey: string }[] = [];
  for (const offset of [-1, 0, 1, 2]) {
    const date = new Date(now);
    date.setDate(date.getDate() + offset);
    const key = dateKeyOf(date);
    for (const time of obligatory) {
      candidates.push({
        time,
        at: prayerInstant(key, time.time, day.timezone),
        dateKey: key,
      });
    }
  }
  candidates.sort((a, b) => a.at.getTime() - b.at.getTime());
  const next = candidates.find((c) => c.at.getTime() > now.getTime());
  if (!next) return null;
  return {
    label: next.time.label,
    time: next.time.time,
    at: next.at,
    tomorrow: next.dateKey > regionToday,
  };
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

function coordsCacheKey(
  latitude: number,
  longitude: number,
  date: Date,
): string {
  return `${CACHE_KEY}.coords.${dateKeyOf(date)}.${latitude.toFixed(3)}.${longitude.toFixed(3)}`;
}

export async function fetchPrayerDayByCoords(
  latitude: number,
  longitude: number,
  label: string,
  date: Date,
  force = false,
  country = "Indonesia",
): Promise<PrayerDay> {
  const city = cleanRegionName(label) || "Lokasi saya";
  const cleanCountry = country.trim() || "Indonesia";
  if (!force) {
    try {
      const raw = window.localStorage.getItem(
        coordsCacheKey(latitude, longitude, date),
      );
      if (raw) {
        const cached = JSON.parse(raw) as PrayerDay;
        if (
          cached.dateKey === dateKeyOf(date) &&
          Array.isArray(cached.times) &&
          typeof cached.timezone === "string"
        ) {
          return { ...cached, city, country: cleanCountry, latitude, longitude };
        }
      }
    } catch {
      // Cache rusak, ambil dari jaringan.
    }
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
  const parsed = parsePrayerDay(payload, city, cleanCountry, date);
  const day = { ...parsed, latitude, longitude };
  try {
    window.localStorage.setItem(
      coordsCacheKey(latitude, longitude, date),
      JSON.stringify(day),
    );
  } catch {
    // Cache gagal bukan masalah, jadwal tetap ditampilkan.
  }
  return day;
}

// Nama kota dari koordinat lewat BigDataCloud, gratis tanpa kunci.
// Gagal apa pun mengembalikan null, pemanggil menampilkan "Lokasi saya".
export interface ReversePlace {
  name: string;
  country: string;
}

export async function reverseGeocodePlace(
  latitude: number,
  longitude: number,
): Promise<ReversePlace | null> {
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
      countryName?: string;
    };
    // locality biasanya kecamatan atau daerahnya, misalnya
    // Kecamatan Binjai Barat. Itu yang Yaff mau tampil, cukup
    // Binjai Barat sesudah kata Kecamatan dibuang. Kota jadi
    // cadangan bila locality kosong.
    const raw = data.locality || data.city || data.principalSubdivision;
    const name = raw ? cleanRegionName(raw) : "";
    if (!name) return null;
    return { name, country: data.countryName?.trim() || "Indonesia" };
  } catch {
    return null;
  }
}

export async function reverseGeocodeCity(
  latitude: number,
  longitude: number,
): Promise<string | null> {
  return (await reverseGeocodePlace(latitude, longitude))?.name ?? null;
}

// Jadwal beberapa hari ke depan untuk alarm azan, supaya alarm tidak
// putus kalau aplikasi lama tidak dibuka. Hari yang gagal dimuat
// dilewati, bukan mengarang jam.
export async function fetchPrayerRange(
  location: PrayerLocation,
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

// Jadwal sebulan penuh seperti video acuan: tabel tanggal, Hijriah,
// dan jam tiap waktu, bisa Bulan Lalu dan Bulan Depan. Data dari
// Aladhan calendar, metode Kemenag yang sama, disimpan per bulan
// supaya membuka lagi tidak menunggu jaringan.
export type PrayerLocation =
  | { kind: "city"; city: string; country: string }
  | {
      kind: "coords";
      latitude: number;
      longitude: number;
      label: string;
      country?: string;
    };

interface AladhanCalendarResponse {
  code?: number;
  data?: AladhanResponse["data"][];
}

export function parsePrayerMonth(
  payload: AladhanCalendarResponse,
  city: string,
  country: string,
  year: number,
  month: number,
): PrayerDay[] {
  if (!Array.isArray(payload.data) || payload.data.length === 0) {
    throw new Error("Aladhan tidak mengirim jadwal bulanan.");
  }
  return payload.data.map((item, index) =>
    parsePrayerDay(
      { data: item },
      city,
      country,
      new Date(year, month - 1, index + 1),
    ),
  );
}

export async function fetchPrayerMonth(
  location: PrayerLocation,
  year: number,
  month: number,
): Promise<PrayerDay[]> {
  const city =
    location.kind === "city" ? location.city : cleanRegionName(location.label);
  const country =
    location.kind === "city"
      ? location.country
      : (location.country ?? "Indonesia");
  const placeKey =
    location.kind === "coords"
      ? `${location.latitude.toFixed(3)}.${location.longitude.toFixed(3)}`
      : `${city.toLowerCase()}.${country.toLowerCase()}`;
  const cacheKey = `${CACHE_KEY}.month.${year}-${String(month).padStart(2, "0")}.${placeKey}`;
  try {
    const raw = window.localStorage.getItem(cacheKey);
    if (raw) {
      const parsed = JSON.parse(raw) as PrayerDay[];
      if (Array.isArray(parsed) && parsed.length >= 28) return parsed;
    }
  } catch {
    // Cache rusak, ambil dari jaringan.
  }
  const url =
    location.kind === "city"
      ? `https://api.aladhan.com/v1/calendarByCity/${year}/${month}` +
        `?city=${encodeURIComponent(location.city)}` +
        `&country=${encodeURIComponent(location.country)}&method=20`
      : `https://api.aladhan.com/v1/calendar/${year}/${month}` +
        `?latitude=${location.latitude}&longitude=${location.longitude}&method=20`;
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error("Tidak bisa menghubungi Aladhan. Cek koneksi internetmu.");
  }
  if (!response.ok) {
    throw new Error(`Aladhan menjawab ${response.status} untuk jadwal bulanan.`);
  }
  const days = parsePrayerMonth(
    (await response.json()) as AladhanCalendarResponse,
    city,
    country,
    year,
    month,
  );
  try {
    window.localStorage.setItem(cacheKey, JSON.stringify(days));
  } catch {
    // Cache gagal bukan masalah.
  }
  return days;
}
