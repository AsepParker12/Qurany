<p align="center">
  <img src="assets/logo.svg" alt="Qurany" width="360" />
</p>

<p align="center"><strong>Closer to the Quran, Every Day.</strong></p>

Qurany adalah aplikasi Al-Qur'an Android (APK) yang ringan, responsif, dan
dirancang untuk bisa dipakai offline. Dibangun dengan React, TypeScript, Vite,
dan Capacitor, dengan desain Liquid Glass yang tenang: kaca hanya di lapisan
navigasi dan kontrol, area baca selalu solid dan kontras tinggi.

Paletnya Pale Khaki: `#948473`, `#BEAB8F`, `#CEB890`, `#DDCEB3`, dan
`#E8E0D1`. Tema terang turun dari khaki muda dan off white hangat dengan teks
cokelat tua pekat. Tema gelap memakai cokelat taupe gelap dari palet yang
sama. Hijau emerald dan forest dari tahap 1 sudah diganti atas pilihan Yaff.

## Status: Tahap 3, tajwid berwarna

Yang sudah berfungsi:

- Beranda: salam sesuai waktu, jam real-time, tanggal Masehi Bahasa Indonesia,
  dan Lanjut membaca bila ada ayat terakhir yang ditandai.
- Tab Al-Qur'an: daftar 114 surah dan 30 juz dari data sync, pencarian surah,
  lompat ke ayat dengan format seperti `2:255`, halaman baca per ayat dengan
  terjemahan, nomor ayat, info juz dan halaman mushaf, ukuran font Arab dan
  terjemahan yang bisa diatur, bookmark, terakhir dibaca, riwayat, salin,
  bagikan, dan navigasi surah sebelum atau sesudahnya. Daftar ayat panjang
  dimuat bertahap supaya scroll tetap ringan.
- Sync data lewat Content Sync API Quran Foundation melalui proxy Cloudflare
  Worker di folder `worker/`. Data disimpan di SQLite perangkat dan dibaca
  offline sesudahnya. Sync ulang berjalan setidaknya tiap 7 hari saat online.
- Tajwid berwarna di halaman baca, hanya dari tanda `text_uthmani_tajweed`
  per kata pada data `quran_core:1` hasil Content Sync. Qurany tidak
  menentukan hukum tajwid sendiri dan tidak menambah kategori: warna hanya
  untuk tanda yang ada di data, legenda mengikuti hukum yang muncul di surah
  yang dibuka, dan hukum yang tidak ditandai data seperti izhar halqi dan
  izhar syafawi tidak diwarnai, hanya dijelaskan di legenda. Ketuk bagian
  berwarna untuk penjelasan hukumnya. Saklarnya ada di halaman baca dan di
  Pengaturan, pilihan tersimpan di perangkat. Sebelum data tersync, ayat
  tampil tanpa warna dan keadaannya dijelaskan apa adanya.
- Beranda ringkas: logo simple, tanggal kecil di kiri, salat berikutnya dan
  hitung mundurnya, jadwal lengkap di menu Salat dari Aladhan metode
  Kementerian Agama RI.
- Pengaturan: alamat proxy, tema Terang, Gelap, atau Sistem, tajwid berwarna,
  Kurangi Transparansi, Kurangi Animasi. Semua tersimpan di perangkat.
- Bottom navigation kapsul melayang dan header kaca yang mengecil saat scroll.
- GitHub Actions membangun APK debug dan menerbitkannya ke Release.

Sebelum kredensial Quran Foundation dan proxy Cloudflare terpasang, tab
Al-Qur'an menampilkan keadaan belum terhubung apa adanya. Tidak ada teks ayat
contoh dan tidak ada data palsu di aplikasi.

Yang belum ada, dan memang belum ditampilkan supaya tidak ada tombol kosong:
mode mushaf per halaman (data layout `mushafs:4` sudah disync, font Utsmani
Hafs dipasang sesudah akun Developer Console aktif, sesuai syarat Quran
Foundation), audio murottal, kiblat, alarm azan, dan fitur ibadah.
Semuanya menyusul per tahap.

## Sumber data

- **Quran Foundation** untuk teks Al-Qur'an, terjemahan, tajwid, dan audio,
  diambil apa adanya lewat Content Sync API. Teks ayat, arti, huruf, bacaan,
  dan tajwid tidak diubah. Client secret tidak pernah masuk APK: aplikasi
  memanggil proxy Worker, secret hanya ada di Worker.
- **Qur'an Kementerian Agama Republik Indonesia** sebagai rujukan verifikasi.
  Terjemahan Bahasa Indonesia edisi Kementerian Agama dipilih dari daftar
  resource resmi saat sync pertama, bukan dari ID tebakan.
- **Aladhan** untuk jadwal salat, tanggal Hijriah, dan kiblat, mulai tahap 5.

Data Al-Qur'an tidak dibundel di APK atau repo ini. Catatan riset API ada di
`docs/quran-foundation-api.md`.

## Pasang proxy

Panduan langkah demi langkah ada di `worker/README.md`. Ringkasnya: buat akun
Quran Foundation Developer Console tipe Backend/server app, buat akun
Cloudflare gratis, deploy folder `worker/` dengan wrangler, pasang
`QF_CLIENT_ID` dan `QF_CLIENT_SECRET` sebagai secret Worker, lalu tempel
alamat Worker ke Pengaturan, Sumber data, di aplikasi. Client secret jangan
dikirim ke chat dan jangan ditulis di repo.

## Build lokal (Android Studio)

Syarat: Node.js 24+, JDK 21, Android Studio terbaru dengan Android SDK 37.

```bash
npm install
npm run build
npx cap sync android
```

`npm run build` menyalin `sql-wasm.wasm` dari `sql.js` 1.11.0 ke
`public/assets` untuk SQLite di web. File itu tidak disimpan di repo.

Lalu buka folder `android/` di Android Studio dan jalankan seperti biasa.
Bila `gradle-wrapper.jar` belum ada, buat sekali dengan Gradle terpasang:

```bash
cd android
gradle wrapper --gradle-version 9.8.2
./gradlew assembleDebug
```

APK debug ada di `android/app/build/outputs/apk/debug/app-debug.apk`.

## Pemeriksaan

```bash
npm run lint
npm run typecheck
npm run test
npm run build
cd worker && npm run typecheck
```

## Tahapan

1. Fondasi, Liquid Glass, navigasi, GitHub Actions, APK debug. (selesai)
2. Proxy Worker, Content Sync, SQLite, halaman baca. (sekarang)
3. Tajwid berwarna.
4. Audio murottal.
5. Jadwal salat, lokasi, kiblat.
6. Alarm azan native.
7. Fitur ibadah dan target khatam.
8. Pencarian terpadu, backup, restore.
9. Testing dan optimasi.
10. Signing dan rilis APK.
