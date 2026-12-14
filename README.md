<p align="center">
  <img src="assets/logo.svg" alt="Qurany" width="360" />
</p>

<p align="center"><strong>Closer to the Quran, Every Day.</strong></p>

Qurany adalah aplikasi Al-Qur'an Android (APK) yang ringan, responsif, dan
dirancang untuk bisa dipakai offline. Dibangun dengan React, TypeScript, Vite,
dan Capacitor, dengan desain Liquid Glass yang tenang: kaca hanya di lapisan
navigasi dan kontrol, area baca selalu solid dan kontras tinggi.

## Status: Tahap 1, fondasi

Yang sudah berfungsi:

- Beranda: salam sesuai waktu, jam real-time, tanggal Masehi Bahasa Indonesia.
- Pengaturan: tema Terang, Gelap, atau Sistem; Kurangi Transparansi; Kurangi
  Animasi. Semua tersimpan di perangkat.
- Bottom navigation kapsul melayang dan header kaca yang mengecil saat scroll.
- Tombol back Android: dari Pengaturan kembali ke Beranda, dari Beranda keluar.
- GitHub Actions membangun APK debug dan menerbitkannya ke Release `stage-1`.

Yang belum ada (sengaja belum ditampilkan supaya tidak ada tombol kosong):
teks Al-Qur'an, terjemahan, tajwid, audio murottal, jadwal salat, kiblat,
alarm azan, dan fitur ibadah. Semuanya menyusul per tahap.

## Sumber data

- **Quran Foundation** untuk teks Al-Qur'an, terjemahan, tajwid, dan audio,
  diambil apa adanya lewat Content Sync API pada tahap berikutnya. Teks ayat,
  arti, huruf, bacaan, dan tajwid tidak diubah.
- **Qur'an Kementerian Agama Republik Indonesia** sebagai rujukan verifikasi.
- **Aladhan** untuk jadwal salat, tanggal Hijriah, dan kiblat.

Data Al-Qur'an tidak dibundel di APK atau repo ini.

## Build lokal (Android Studio)

Syarat: Node.js 24+, JDK 21, Android Studio terbaru dengan Android SDK 37.

```bash
npm install
npm run build
npx cap sync android
```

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
```

## Tahapan

1. Fondasi, Liquid Glass, navigasi, GitHub Actions, APK debug. (sekarang)
2. Proxy Worker, Content Sync, SQLite, halaman baca.
3. Tajwid berwarna.
4. Audio murottal.
5. Jadwal salat, lokasi, kiblat.
6. Alarm azan native.
7. Fitur ibadah dan target khatam.
8. Pencarian terpadu, backup, restore.
9. Testing dan optimasi.
10. Signing dan rilis APK.
