// Negara dan daerahnya dari Countries States Cities Database
// (github.com/dr5hn/countries-states-cities-database), lisensi
// Open Database License ODbL v1.0, atribusi wajib dan ditulis di
// aplikasi serta README. Diambil saat build seperti data halaman,
// hasilnya dibundel ke APK lewat public/data/regions.json. Nama
// negara, ibu kota, daerah, dan koordinat tidak dikarang: script
// berhenti kalau datanya tidak lengkap.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const target = "public/data/regions.json";
const base =
  "https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json";

if (existsSync(target)) {
  console.log("Data negara dan daerah sudah ada, lewati unduhan.");
} else {
  const [countriesRes, statesRes] = await Promise.all([
    fetch(`${base}/countries.json`),
    fetch(`${base}/states.json`),
  ]);
  if (!countriesRes.ok || !statesRes.ok) {
    throw new Error(
      `Unduh data negara gagal: HTTP ${countriesRes.status} dan ${statesRes.status}.`,
    );
  }
  const countriesRaw = await countriesRes.json();
  const statesRaw = await statesRes.json();
  if (!Array.isArray(countriesRaw) || countriesRaw.length < 240) {
    throw new Error(`Data negara tidak lengkap: ${countriesRaw?.length}.`);
  }
  if (!Array.isArray(statesRaw) || statesRaw.length < 4000) {
    throw new Error(`Data daerah tidak lengkap: ${statesRaw?.length}.`);
  }

  const countries = [];
  const known = new Set();
  for (const item of countriesRaw) {
    const iso2 = String(item.iso2 ?? "").trim().toUpperCase();
    const name = String(item.name ?? "").trim();
    if (!iso2 || !name || known.has(iso2)) continue;
    known.add(iso2);
    countries.push([
      iso2,
      name,
      String(item.capital ?? "").trim(),
      Number(item.latitude) || 0,
      Number(item.longitude) || 0,
    ]);
  }
  countries.sort((a, b) => a[1].localeCompare(b[1]));

  const regions = {};
  let regionCount = 0;
  for (const item of statesRaw) {
    const code = String(item.country_code ?? "").trim().toUpperCase();
    const name = String(item.name ?? "").trim();
    const latitude = Number(item.latitude);
    const longitude = Number(item.longitude);
    if (!known.has(code) || !name) continue;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
    // Daerah tingkat pertama saja, provinsi atau negara bagian.
    if (item.level != null && String(item.level) !== "1") continue;
    (regions[code] ??= []).push([
      name,
      latitude,
      longitude,
      String(item.type ?? "").trim(),
    ]);
    regionCount += 1;
  }
  for (const list of Object.values(regions)) {
    list.sort((a, b) => a[0].localeCompare(b[0]));
  }
  if (countries.length < 240 || regionCount < 3000) {
    throw new Error(
      `Data negara dan daerah tidak lengkap: ${countries.length} negara, ${regionCount} daerah.`,
    );
  }

  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(
    target,
    JSON.stringify({
      source:
        "Data negara dan daerah: Countries States Cities Database (github.com/dr5hn/countries-states-cities-database), lisensi ODbL v1.0.",
      countries,
      regions,
    }),
  );
  console.log(
    `Data negara terunduh, ${countries.length} negara, ${regionCount} daerah.`,
  );
}
