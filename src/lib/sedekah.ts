// Daftar tujuan Bersedekah. Link hanya halaman resmi lembaganya,
// bukan kampanye orang. Jajan Admin belum ada Saweria, url null
// dan kartunya belum bisa dibuka.
export interface SedekahItem {
  id: string;
  name: string;
  initials: string;
  url: string | null;
}

export const SEDEKAH_ITEMS: SedekahItem[] = [
  { id: "baznas", name: "Baznas", initials: "B", url: "https://baznas.go.id/infak" },
  { id: "kitabisa", name: "Kitabisa", initials: "K", url: "https://www.kitabisa.com/" },
  { id: "dompet-dhuafa", name: "Dompet Dhuafa", initials: "DD", url: "https://digital.dompetdhuafa.org/" },
  { id: "rumah-yatim", name: "Rumah Yatim", initials: "RY", url: "https://www.rumahyatim.org/" },
  { id: "lazismu", name: "Lazismu", initials: "L", url: "https://donasi.lazismu.org/explore" },
  { id: "jajan-admin", name: "Jajan Admin", initials: "JA", url: null },
];
