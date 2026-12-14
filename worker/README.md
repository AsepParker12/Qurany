# Proxy Quran Foundation untuk Qurany

Aplikasi Qurany tidak menyimpan client secret Quran Foundation. Secret itu tinggal di Cloudflare Worker ini, dan aplikasi hanya mengambil data lewat Worker. Worker membuka lima jalur saja: daftar terjemahan, daftar tafsir, daftar qari audio per surah, Content Sync, dan snapshot resource. Jalur lain ditolak.

## Yang perlu kamu siapkan

Dua akun, dua-duanya atas namamu sendiri. Jangan kirim client secret ke chat, ke repo, atau ke siapa pun. Secret itu kamu pasang sendiri ke Worker pada langkah 4.

## Langkah 1, daftar Quran Foundation

1. Buka Developer Console Quran Foundation dan buat akun.
2. Buat aplikasi baru, pilih tipe **Backend/server app**. Tipe ini yang menerima client secret. Tipe frontend atau mobile tidak menerima scope Content, jadi Qurany tidak bisa mengambil data lewat tipe itu.
3. Simpan `client_id` dan `client_secret` yang ditampilkan. Secret hanya ditampilkan sekali.
4. Izin baca Content produksi biasanya langsung aktif untuk aplikasi Backend/server. Kalau konsol meminta memilih scope, pilih yang Qurany pakai: `content.sync.read`, `content.translations.read`, `content.tafsirs.read`, `content.audio.read`, `content.quran.read`.

## Langkah 2, daftar Cloudflare

Buat akun Cloudflare gratis. Paket Workers gratis cukup untuk pemakaian pribadi Qurany.

## Langkah 3, deploy Worker

Dari folder `worker/` ini, di komputer yang ada Node.js:

```bash
npm install
npx wrangler login
npx wrangler deploy
```

Wrangler akan menampilkan alamat Worker, bentuknya `https://qurany-proxy.<subdomain-kamu>.workers.dev`. Alamat itu yang nanti kamu tempel di Pengaturan Qurany.

## Langkah 4, pasang secret

```bash
npx wrangler secret put QF_CLIENT_ID
npx wrangler secret put QF_CLIENT_SECRET
```

Tiap perintah meminta kamu menempel nilainya di terminal. Nilai itu tersimpan sebagai secret Worker dan tidak masuk repo.

Kalau lebih suka lewat dashboard: buka Workers and Pages, pilih `qurany-proxy`, masuk Settings, lalu Variables and Secrets, tambahkan `QF_CLIENT_ID` dan `QF_CLIENT_SECRET` sebagai secret.

## Langkah 5, cek

Buka `https://qurany-proxy.<subdomain-kamu>.workers.dev/health` di browser. Jawaban yang benar bentuknya begini:

```json
{"ok":true,"service":"qurany-proxy","environment":"production","configured":true}
```

Kalau `configured` masih `false`, secret belum terpasang. Ulangi langkah 4.

Sesudah itu tempel alamat Worker ke Qurany, di Pengaturan, bagian Sumber data, lalu tekan Simpan dan Tes koneksi.

## Catatan

`QF_ENV` di `wrangler.toml` menentukan lingkungan. `production` berisi data lengkap 114 surah. `prelive` hanya berisi surah 1 dan 2, gunanya untuk tes, dan token prelive tidak bekerja di produksi.

Rate limit Worker ini 120 permintaan per menit per alamat IP, dihitung di memori isolate Cloudflare. Itu rem kasar supaya proxy tidak dipakai orang lain secara berlebihan, bukan kuota pasti.

Kredit sumber data ada di layar Tentang Qurany. Font dan audio punya syarat kredit sendiri dari Quran Foundation, dibahas di `docs/quran-foundation-api.md`.
