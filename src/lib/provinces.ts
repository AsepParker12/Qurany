// Pilih Provinsi seperti video acuan Yaff: cari provinsi, ketuk,
// wilayah terisi ibu kota provinsinya. Jadwal tetap dari Aladhan
// metode Kemenag, ibu kota hanya nama kota untuk dicari.
export interface Province {
  name: string;
  capital: string;
}

export const PROVINCES: Province[] = [
  { name: "Aceh", capital: "Banda Aceh" },
  { name: "Sumatera Utara", capital: "Medan" },
  { name: "Sumatera Barat", capital: "Padang" },
  { name: "Riau", capital: "Pekanbaru" },
  { name: "Kepulauan Riau", capital: "Tanjung Pinang" },
  { name: "Jambi", capital: "Jambi" },
  { name: "Sumatera Selatan", capital: "Palembang" },
  { name: "Kepulauan Bangka Belitung", capital: "Pangkal Pinang" },
  { name: "Bengkulu", capital: "Bengkulu" },
  { name: "Lampung", capital: "Bandar Lampung" },
  { name: "DKI Jakarta", capital: "Jakarta" },
  { name: "Jawa Barat", capital: "Bandung" },
  { name: "Banten", capital: "Serang" },
  { name: "Jawa Tengah", capital: "Semarang" },
  { name: "DI Yogyakarta", capital: "Yogyakarta" },
  { name: "Jawa Timur", capital: "Surabaya" },
  { name: "Bali", capital: "Denpasar" },
  { name: "Nusa Tenggara Barat", capital: "Mataram" },
  { name: "Nusa Tenggara Timur", capital: "Kupang" },
  { name: "Kalimantan Barat", capital: "Pontianak" },
  { name: "Kalimantan Tengah", capital: "Palangka Raya" },
  { name: "Kalimantan Selatan", capital: "Banjarmasin" },
  { name: "Kalimantan Timur", capital: "Samarinda" },
  { name: "Kalimantan Utara", capital: "Tanjung Selor" },
  { name: "Sulawesi Utara", capital: "Manado" },
  { name: "Gorontalo", capital: "Gorontalo" },
  { name: "Sulawesi Tengah", capital: "Palu" },
  { name: "Sulawesi Barat", capital: "Mamuju" },
  { name: "Sulawesi Selatan", capital: "Makassar" },
  { name: "Sulawesi Tenggara", capital: "Kendari" },
  { name: "Maluku", capital: "Ambon" },
  { name: "Maluku Utara", capital: "Sofifi" },
  { name: "Papua Barat", capital: "Manokwari" },
  { name: "Papua Barat Daya", capital: "Sorong" },
  { name: "Papua", capital: "Jayapura" },
  { name: "Papua Selatan", capital: "Merauke" },
  { name: "Papua Tengah", capital: "Nabire" },
  { name: "Papua Pegunungan", capital: "Wamena" },
];

export function filterProvinces(query: string): Province[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return PROVINCES;
  return PROVINCES.filter(
    (province) =>
      province.name.toLowerCase().includes(needle) ||
      province.capital.toLowerCase().includes(needle),
  );
}
