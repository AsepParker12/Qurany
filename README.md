<p align="center">
  <img src="assets/logo.svg" alt="Alqurany" width="360" />
</p>

<p align="center"><strong>Closer to the Quran, Every Day.</strong></p>

Alqurany adalah aplikasi Al-Qur'an Android (APK) yang ringan dan bisa dipakai
offline. Dibangun dengan React, TypeScript, Vite, dan Capacitor.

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

Notifikasi update: aplikasi mengecek daftar rilis GitHub sekali saat dibuka, termasuk rilis prerelease, dan menampilkan dialog Unduh update bila ada versi lebih baru.
