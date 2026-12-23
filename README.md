<p align="center">
  <img src="assets/logo.svg" alt="Alqurany" width="360" />
</p>

<p align="center"><strong>Closer to the Quran, Every Day.</strong></p>

Alqurany adalah aplikasi Al-Qur'an Android (APK) dan web yang ringan.
Dibangun dengan React, TypeScript, Vite, dan Capacitor dari kode yang sama.

## Fitur

- Beranda: salam, tanggal Masehi dan Hijriah, salat berikutnya dengan garis
  waktu, Terakhir Baca, Panduan Shalat, dan akses cepat.
- Al-Qur'an: 114 surah, 30 juz, bookmark, pencarian ayat, lompat ke ayat
  (contoh `2:255`), terjemahan, transliterasi, tajwid berwarna, dan murotal.
  Qari bawaan pengguna baru Misyari Rasyid Al-Afasi, pilihan qari yang
  sudah tersimpan tidak ditimpa.
- Jadwal salat, lokasi, arah kiblat, dan alarm azan.
- Tasbih, target khatam, Panduan Shalat 35 panduan, dan Bersedekah.
- Bahasa Indonesia dan Inggris saja. Bawaan mengikuti bahasa HP: HP
  Indonesia jadi Indonesia, bahasa lain apa pun jadi Inggris. Di
  Pengaturan pilihannya Indonesia dan English saja, sekali dipilih
  manual tersimpan dan dipakai terus. Arti ayat Indonesia tetap Kemenag,
  Inggris Saheeh International. Panduan Shalat 35 panduan ada bahasa
  Inggrisnya, Arab dan latin tetap.
- Tema terang dan gelap. Warna tajwid tidak ikut berubah saat ganti tema.
- Navigasi bawah dan baris atas halaman baca tembus pandang 70% dengan blur
  kaca, kecuali Kurangi Transparansi dinyalakan.
- Tombol kembali halaman turunan melayang kaca di kiri atas saat di-scroll,
  kepala halaman diberi ruang supaya judul dan isi tidak ketimpa.

Teks Arab, terjemahan, dan tajwid dibundel di aplikasi
(`public/data`), jadi bisa dibaca tanpa internet.

## Tampilan

Tema navy dan emas dengan corak geometri Islam. Corak Beranda ada di
`src/corak-beranda.css` (dimuat paling akhir lewat `src/main.tsx`). Logo
dibuat oleh `scripts/generate-logo.mjs` saat build.

## Sumber data dan kredit

- Teks Arab, transliterasi, dan terjemahan Indonesia: Kementerian Agama RI
  lewat EQuran.id API v2, diambil sekali oleh `scripts/fetch-bundle.mjs`.
- Terjemahan Inggris: Saheeh International, diterbitkan Noor International
  Center, dari QuranEnc.com (`english_saheeh`) versi 1.1.2, diambil sekali
  oleh `scripts/fetch-english.mjs` ke `public/data/translation-en.json`,
  114 surah 6.236 ayat, teks tidak diubah, terbundel offline.
- Batas juz dan halaman mushaf: metadata Tanzil Project (CC BY).
- Tajwid berwarna: anotasi cpfair/quran-tajweed (CC BY 4.0), dipetakan ke
  teks Kemenag oleh `scripts/build-tajweed.mjs`. Hukum yang tidak ada di
  data itu, termasuk izhar syafawi, idgham mutamatsilain, alif lam
  qamariyah, mad badal, iwadh, lin, shilah, tamkin, ra tafkhim tarqiq, dan
  lam jalalah, ditandai dari huruf dan harakat teks bundel di
  `src/lib/tajweed.ts`. Warna tanda berhenti mengikuti pedoman tajwid
  warna LPMQ.
- Jadwal salat dan tanggal Hijriah: Aladhan, metode Kemenag RI.

Kredit lengkap ada di layar Tentang Aplikasi.

## Build lokal

Syarat: Node.js 24+, JDK 21, Android SDK 37.

```bash
npm install
npm run build
npx cap sync android
cd android
gradle assembleDebug
```

APK ada di `android/app/build/outputs/apk/debug/app-debug.apk`.
Build otomatis berjalan di GitHub Actions (`.github/workflows/android.yml`)
dan APK terbit di Releases.

## Versi web

Alamat awal: https://asepparker12.github.io/Qurany/

Deploy otomatis tiap push ke `main` lewat
`.github/workflows/pages.yml` (GitHub Pages). Base path build diambil
dari env `VITE_BASE_PATH`: `/Qurany/` untuk GitHub Pages proyek, `/`
untuk Android dan domain sendiri. Build web lokal:

```bash
npm run build:web
```

Nanti ganti domain sendiri bisa: ubah `VITE_BASE_PATH` di
`.github/workflows/pages.yml` jadi `/`, tambah file `public/CNAME`
berisi domainnya, lalu arahkan DNS domain ke GitHub Pages. Kode tidak
perlu diubah.

Di web, bookmark dan tanda terakhir baca tersimpan di browser
(SQLite web jeep-sqlite). Alarm azan dan murotal latar belakang hanya
di Android, kompas memakai sensor browser bila ada, lokasi memakai
izin lokasi browser, dialog update APK tidak tampil di web.

## Pemeriksaan

```bash
npm run lint
npm run typecheck
npm run test
```

## Struktur

- `src/App.tsx`: kerangka aplikasi, Beranda, navigasi, pengaturan.
- `src/features/`: Al-Qur'an, Kiblat, Ibadah, Panduan, Sedekah, cari ayat.
- `src/lib/`: logika murni (salat, kiblat, tajwid, database, pengaturan) dan tesnya.
- `scripts/`: pembuat logo, azan, font, dan data saat build.
- `android/`: proyek Android Capacitor.

Notifikasi update: aplikasi Android mengecek daftar rilis GitHub sekali saat dibuka, termasuk rilis prerelease, dan menampilkan dialog Unduh update bila ada versi lebih baru. Versi web tidak menampilkan dialog itu.

Pesan lokasi mengarahkan ke ikon pin di atas untuk pilih wilayah,
bukan isi manual di bawah. Kartu salat Beranda saat wilayah belum
dipilih menulis "Pilih wilayah dulu." dan pilnya dibatasi supaya
tidak masuk ke bawah tombol panah emas. Kartu Jadwal Shalat saat
jadwal belum tampil ringkas setinggi isinya.
Navigasi bawah memakai tinggi viewport kecil (100svh) supaya label
Beranda, Al-Qur'an, Salat, Pengaturan utuh terbaca di web dan
Android. Versi web ada tombol Unduh aplikasi di kanan atas Beranda,
membuka rilis APK terbaru di tab baru, tidak tampil di Android.
Titik tiga Beranda hanya tampil di APK Android, di versi web
dihilangkan. Khusus web, di bawah kotak akses cepat Beranda ada
tulisan kecil Tentang Alqurany di tengah sebelum navigasi, ketuk
membuka dialog Tentang yang sama seperti aplikasi berisi sumber
data, ikut bahasa Indonesia dan English. Di APK tulisan itu tidak
tampil karena Tentang sudah ada di titik tiga.

## Lisensi

Kode Alqurany dilisensikan di bawah [MIT License](LICENSE).

Lisensi itu hanya berlaku untuk kode buatan pengembang Alqurany. Data
ayat Al-Qur'an, terjemahan Kemenag, terjemahan Inggris Saheeh
International, font LPMQ Isep Misbah, anotasi tajwid, dan audio murotal
tetap mengikuti syarat dan lisensi sumbernya masing-masing, dan tidak
ikut dilisensikan di bawah MIT.
