// Pilih Negara lalu provinsi atau daerah mengikuti negara itu,
// seperti permintaan Yaff. Data negara dan daerah tingkat pertama
// dari Countries States Cities Database (ODbL v1.0, atribusi di
// dialog dan README), diunduh saat build oleh
// scripts/fetch-regions.mjs dan dibundel ke APK. Indonesia tetap
// memakai 38 provinsi dan ibu kotanya dari provinces.ts.
import { assetPath } from "./assetPath";
import { PROVINCES } from "./provinces";

export interface CountryOption {
  iso2: string;
  name: string;
  nameId: string;
  capital: string;
  latitude: number;
  longitude: number;
}

export interface RegionOption {
  name: string;
  latitude: number;
  longitude: number;
  type: string;
  // Ibu kota provinsi, khusus Indonesia.
  capital?: string;
}

export interface RegionsData {
  countries: CountryOption[];
  regions: Record<string, RegionOption[]>;
}

type CountryTuple = [string, string, string, number, number];
type RegionTuple = [string, number, number, string];

export function countryNameId(iso2: string, fallback: string): string {
  try {
    return (
      new Intl.DisplayNames(["id"], { type: "region" }).of(iso2) ?? fallback
    );
  } catch {
    return fallback;
  }
}

export function parseRegionsData(payload: {
  countries?: CountryTuple[];
  regions?: Record<string, RegionTuple[]>;
}): RegionsData {
  const countries = (payload.countries ?? [])
    .filter((item) => item[0] && item[1])
    .map(([iso2, name, capital, latitude, longitude]) => ({
      iso2,
      name,
      nameId: countryNameId(iso2, name),
      capital,
      latitude,
      longitude,
    }))
    .sort((a, b) => a.nameId.localeCompare(b.nameId, "id"));
  const regions: Record<string, RegionOption[]> = {};
  for (const [code, list] of Object.entries(payload.regions ?? {})) {
    regions[code] = list
      .filter((item) => item[0])
      .map(([name, latitude, longitude, type]) => ({
        name,
        latitude,
        longitude,
        type,
      }));
  }
  return { countries, regions };
}

let cache: Promise<RegionsData> | null = null;

export function loadRegions(): Promise<RegionsData> {
  cache ??= fetch(assetPath("data/regions.json"))
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json() as Promise<{
        countries?: CountryTuple[];
        regions?: Record<string, RegionTuple[]>;
      }>;
    })
    .then(parseRegionsData)
    .catch((err: unknown) => {
      cache = null;
      throw err;
    });
  return cache;
}

export function filterCountries(
  countries: CountryOption[],
  query: string,
): CountryOption[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return countries;
  return countries.filter(
    (country) =>
      country.nameId.toLowerCase().includes(needle) ||
      country.name.toLowerCase().includes(needle) ||
      country.capital.toLowerCase().includes(needle),
  );
}

export function regionsForCountry(
  data: RegionsData,
  country: CountryOption,
): RegionOption[] {
  if (country.iso2 === "ID") {
    return PROVINCES.map((province) => ({
      name: province.name,
      capital: province.capital,
      latitude: 0,
      longitude: 0,
      type: "provinsi",
    }));
  }
  return data.regions[country.iso2] ?? [];
}

export function filterRegions(
  regions: RegionOption[],
  query: string,
): RegionOption[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return regions;
  return regions.filter(
    (region) =>
      region.name.toLowerCase().includes(needle) ||
      (region.capital ?? "").toLowerCase().includes(needle),
  );
}

const TYPE_LABELS: Record<string, string> = {
  province: "Provinsi",
  state: "Negara bagian",
  region: "Daerah",
  governorate: "Kegubernuran",
  prefecture: "Prefektur",
  district: "Distrik",
  county: "County",
  department: "Departemen",
  municipality: "Kotamadya",
  territory: "Teritori",
  emirate: "Emirat",
  division: "Divisi",
  canton: "Kanton",
  parish: "Paroki",
  borough: "Borough",
};

export function regionTypeLabel(type: string): string {
  return TYPE_LABELS[type.trim().toLowerCase()] ?? type;
}
