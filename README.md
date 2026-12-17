<p align="center">
  <img src="assets/logo.svg" alt="Alqurany" width="360" />
</p>

<p align="center"><strong>Closer to the Quran, Every Day.</strong></p>

Alqurany adalah aplikasi Al-Qur'an Android (APK) yang ringan, responsif, dan
dirancang untuk bisa dipakai offline. Dibangun dengan React, TypeScript, Vite,
dan Capacitor, dengan desain Liquid Glass yang tenang: kaca hanya di lapisan
navigasi dan kontrol, area baca selalu solid dan kontras tinggi.

Namanya Alqurany sejak 15 Des 2026, logo tulisan alqurany arang dengan q kuning cerah
dengan bulan bintang di latar putih. Tema Yaff: putih tulang #F7F7F1, hitam #0A0A0A, abu, dan aksen
khaki sedang #9A8A70, tidak gelap tidak terang. Latar putih tulang
dengan bentuk organik melengkung khaki dan hitam di pojok pojok,
versi SVG lokal ringan. Khaki aksen tombol dan penanda dengan
tulisan hitam di atasnya. Kartu dan area baca tetap solid putih
tulang supaya tulisan kebaca, bentuk latar hanya di pojok. Tema
gelap hitam #0A0A0A aksen khaki. Tulisan abu sekunder digelapkan
supaya jelas terbaca orang tua, terang cokelat abu gelap dan gelap
krem terang.
Warna tajwid tidak ikut berubah.

## Status: 0.5.0, data bundel Kemenag

Yang sudah berfungsi:

- Beranda: salam sesuai waktu, tanggal Masehi dan Hijriah kecil di kiri,
  salat berikutnya, dan kartu Terakhir baca yang simple.
- Tab Al-Qur'an: daftar 114 surah, 30 juz, dan daftar bookmark dari data
  bundel dan SQLite lokal, pencarian
  surah, lompat ke ayat dengan format seperti `2:255`, halaman baca per ayat
  dengan terjemahan yang bisa dimatikan di Pengaturan, nomor ayat dengan
  info juz di atasnya, bookmark, terakhir dibaca, riwayat, salin dengan
  pemberitahuan "Teks tersalin", dan bagikan lewat lembar bagikan Android.
  Tandai terakhir dibaca langsung kembali ke Beranda. Ayat ditahan lama, tombol disembunyikan atau tidak, memunculkan bar Tandai terakhir dibaca dan
  Pilih teks. Dibuka dari tab Juz, bismillah Al-Fatihah tampil sebagai
  pembuka tanpa nomor ayat dan penomoran ayat tidak bergeser. Posisi
  terakhir hanya selama proses aplikasi hidup: keluar tanpa menghapus
  recent apps tetap di layar yang sama, dihapus dari recent apps mulai
  lagi dari Beranda. Bismillah tampil di awal setiap surah seperti mushaf, kecuali
  At-Taubah, dan di Al-Fatihah tetap ayat 1 sesuai data. Nama surah di atas
  bisa digeser dari kanan ke kiri untuk surah berikutnya, kapsulnya diam
  dan hanya tulisan nama surahnya yang bergeser, ada pemilih 114
  surah buat loncat langsung. Toolbar melayang berisi tombol kembali,
  cari ayat, mata untuk menyembunyikan tombol ayat, dan tombol murotal
  berangka ayat. Saat scroll, mata dan murotal memisah tetap melayang,
  sisanya menyusut hilang, scroll ke atas lagi toolbar utuh. Daftar ayat
  panjang termuat otomatis saat scroll mendekati bawah.
- Teks Arab, transliterasi, dan terjemahan dibundel di aplikasi
  (`public/data/quran-bundle.json`, diambil sekali saat build oleh
  `scripts/fetch-bundle.mjs`), di-seed ke SQLite saat pertama dibuka, lalu
  langsung bisa dibaca offline tanpa unduh dan tanpa internet. Info halaman
  mushaf per ayat tidak ada di data bundel, jadi tidak ditampilkan.
- Tajwid berwarna di atas teks bundel Kemenag: anotasi cpfair/quran-tajweed
  (CC BY 4.0) terverifikasi huruf per huruf, warna tanda waqaf mengikuti
  Pedoman Tajwid Sistem Warna LPMQ, izhar halqi diwarnai sebagai
  ekstra di luar pedoman itu, alif kecil tegak diwarnai mad asli.
  Legenda mengikuti hukum yang muncul
  di surah yang dibuka, ketuk bagian berwarna untuk penjelasan. Tajwid
  bisa dimatikan dan legenda warnanya dibuka dari Pengaturan bagian Bacaan.
- Murotal per ayat dan per surah, streaming online dari EQuran.id, enam
  qari bisa dipilih di Pengaturan, qari bawaan Abdurrahman as-Sudais untuk
  pengguna baru. Ayat yang diputar disorot dan di-scroll otomatis, lanjut
  ayat berikutnya sampai akhir surah, ayat berikutnya dimuat duluan supaya
  ganti ayat tanpa jeda. Tombol Latar belakang di pemutar membuat murotal
  jalan di latar belakang seperti musik dengan notifikasi dan kontrol,
  hanya bila tombol itu dipencet. Tanpa mode itu, keluar aplikasi murotal
  berhenti. URL audio per ayat diturunkan dari pola CDN EQuran.id yang
  terverifikasi, file audionya tidak dibundel.
- Beranda ringkas: logo simple, tanggal kecil di kiri, salat berikutnya dan
  hitung mundurnya, jadwal lengkap di menu Salat dari Aladhan metode
  Kementerian Agama RI. Wilayah bisa dari lokasi pengguna lewat tombol
  Gunakan lokasi saya, di Android izin lokasi diminta plugin native
  dan koordinat dibaca LocationManager, nama wilayah dari Geocoder
  Android atau reverse geocode BigDataCloud gratis tanpa kunci, atau
  isi manual. Izin ditolak atau lokasi HP mati pesannya singkat dan
  jadwal tetap memakai wilayah manual. Teks UI tidak
  bisa diseleksi sembarangan, kecuali kolom input dan ayat saat mode
  Pilih teks aktif.
- Pengaturan: tema Terang (bawaan), Gelap, atau Sistem, font dan ukuran
  huruf Arab dan terjemahan, tampilkan arti, qari, tajwid berwarna,
  navigasi bawah bisa dimatikan, Kurangi Transparansi, Kurangi Animasi.
  Semua tersimpan di perangkat.
- Header Alqurany melayang dan berblur kaca kuat, lebar penuh di kiri di
  Beranda dan beranimasi mengecil bergeser ke kanan di menu lain, diganti kapsul nama surah di
  halaman baca. Navigasi bawah kapsul melayang berblur kuat, menutup jadi
  satu tombol saat scroll ke bawah dan membuka lagi saat scroll ke atas
  atau tombolnya diketuk. Khusus halaman baca Qur'an navigasi bawaan
  kecil satu tombol bulat buku di kiri bawah, lengkap Beranda Al-Qur'an
  Salat Pengaturan hanya sesudah tombol itu dipencet, dan scroll bacaan
  arah mana pun menyusutkannya lagi. Menu lain tetap seperti biasa.
  Pindah menu navigasi selalu penuh dan diam,
  indikator menu tidak melampaui kapsul, mengecil hanya sesudah scroll
  ke bawah beneran di halaman itu. Logo di ikon launcher dikecilkan
  dengan ruang aman sekelilingnya supaya bulan bintang tidak ketutup
  tepi ikon, logo di dalam aplikasi tetap ukuran semula.
- GitHub Actions membangun APK debug dan menerbitkannya ke Release.


Yang belum ada, dan memang belum ditampilkan supaya tidak ada tombol kosong:
mode mushaf per halaman, unduh audio offline, kiblat, dan fitur
ibadah. Semuanya menyusul per tahap.

## Sumber data

- **Kementerian Agama Republik Indonesia lewat EQuran.id** untuk teks Arab,
  transliterasi, dan terjemahan Indonesia. Data diambil sekali saat build
  dari EQuran.id API v2 (gratis tanpa API key, sumber Al-Quran Kemenag RI
  menurut equran.id/apidev) oleh `scripts/fetch-bundle.mjs`, divalidasi 114
  surah dan 6.236 ayat, lalu dibundel di aplikasi. Teks ayat dan arti tidak
  diubah satu huruf pun.
- **Metadata Tanzil Project** (tanzil.net, lisensi CC BY) untuk batas 30 juz.
- **Aladhan** untuk jadwal salat dan tanggal Hijriah, metode Kementerian
  Agama Republik Indonesia.

Jalur lama Content Sync Quran Foundation lewat proxy Cloudflare Worker di
folder `worker/` sudah tidak dipakai untuk teks dan terjemahan sejak 0.5.0,
atas keputusan Yaff 15 Des 2026 supaya data lengkap dan langsung terlihat
tanpa unduh. Catatan riset API lama ada di `docs/quran-foundation-api.md`.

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
```

## Tahapan

1. Fondasi, Liquid Glass, navigasi, GitHub Actions, APK debug. (selesai)
2. Proxy Worker, Content Sync, SQLite, halaman baca. (selesai, jalur sync diganti bundel di 0.5.0)
3. Tajwid berwarna. (pernah jalan dari data sync, disembunyikan sejak 0.5.0 sampai ada data terverifikasi untuk teks bundel)
4. Audio murottal.
5. Jadwal salat, lokasi, kiblat.
6. Alarm azan native.
7. Fitur ibadah dan target khatam.
8. Pencarian terpadu, backup, restore.
9. Testing dan optimasi.
10. Signing dan rilis APK.

## Catatan performa dan UI 15 Des 2026 sore

Pindah tab dan animasi header dibuat smooth: loop render dari penyimpanan
posisi terakhir diputus, timer hitung mundur salat tidak lagi me-render
ulang halaman baca tiap detik, header beranimasi dengan transform dan
clip-path, daftar panjang memakai content-visibility. Seed bundel pertama
dikirim ke SQLite per potongan kecil supaya layar tidak terkunci sampai
Android bilang aplikasi tidak merespons. Posisi aplikasi hanya hidup di memori
selama proses berjalan: keluar tanpa menghapus dari recent apps tetap
kembali ke posisi terakhir, dihapus dari recent apps atau pemasangan
baru selalu mulai dari Beranda. Posisi tidak disimpan ke localStorage
atau Preferences, sisa simpanan versi lama dibersihkan saat mulai.
Terakhir baca dan bookmark tetap tersimpan di SQLite. Bar tahan ayat tampil di tengah
layar dan tertutup dengan menekan di luarnya. Penjelasan tajwid melayang
di bawah tanpa menggeser ayat. Warna UI putih tulang, hitam, abu, dan
khaki sedang, latar bentuk organik melengkung khaki dan hitam di
pojok pojok, permukaan bacaan solid putih tulang, tema gelap hitam
aksen khaki.
Pembuka aplikasi berlatar putih tulang dengan logo Alqurany sejak
splash Android dan cat pertama WebView, tidak ada layar hitam kosong,
dan Beranda tampil sebelum database dibuka. Keyboard muncul, navigasi bawah tetap
di bawah tertutup keyboard. Kartu Wilayah tanpa tulisan status lokasi.


## Alarm azan 15 Des 2026

Notifikasi waktu salat selalu muncul bila wilayah dipilih dan izin
notifikasi diberikan. Bunyi azan terpisah: saklar di tiap waktu salat
di menu Salat, bawaan mati, pengguna menyalakan sendiri. Nyala berarti
azan berkumandang penuh, mati berarti notifikasi saja tanpa bunyi.
Suara dari file Yaff sendiri, Subuh memakai file Subuh yang ada
as-salatu khairun minan naum, Zuhur sampai Isya file biasa, disimpan
base64 di scripts/generate-adhan.mjs dan ditulis jadi raw Android
saat build. Alarm tepat waktu dipasang 7 hari ke depan dari wilayah
tersimpan, metode Kemenag, diperbarui tiap aplikasi dibuka atau
wilayah dan saklar berubah, dan dipasang ulang sesudah HP restart
atau zona waktu berubah. Aplikasi perlu dibuka berkala supaya jadwal
berikutnya ikut terpasang. Kartu di menu Salat judulnya Notifikasi
azan, isinya keterangan Aktif atau Tidak aktif saja, tombol izin
bila belum diberikan, dan tes azan Subuh dan biasa. Belum dites di
HP Yaff.

## Kiblat dan pencarian ayat 15 Des 2026

Menu Kiblat sendiri dari Akses cepat Beranda, tampilannya dibuat
ulang seperti video acuan Yaff 15 Des 2026 dengan warna khaki
Alqurany: kompas besar bersih di tengah, cincin bertanda derajat,
Ka'bah kecil di cincin pada arah kiblat, penanda arah HP segitiga di
atas, jarum utara khaki. Di bawahnya sudut besar, tulisan SUDUT
KIBLAT, petunjuk Putar ke Kiri atau Putar ke Kanan sekian derajat,
tanda Sudah menghadap kiblat, nama wilayah, mata angin, jarak, dan
tombol Kalibrasi Sensor yang membuka petunjuk angka 8 singkat.
Koordinat dari lokasi saya atau wilayah manual dari meta Aladhan,
hitungan lokal tanpa internet, jarum dihaluskan dari sensor native.
HP tanpa sensor kompas seperti Redmi 10C tampil desain yang sama
dengan dial diam utara di atas, petunjuk dari utara putar ke kiri
atau kanan sekian derajat, keterangan HP ini tidak mendukung
kompas, tombol kalibrasi mati, jarum tidak pura-pura bergerak.
Wilayah belum dipilih diajak pilih lokasi dulu, tidak ada kota
bawaan.

Pencarian ayat dari tombol Cari ayat di bawah cari surah di menu
Al-Qur'an: kata Arab
tanpa harakat, latin tanpa aksen, atau arti Indonesia, offline dari
data bundel yang sama dengan bacaan. Hasil nama surah, nomor ayat,
potongan Arab dan arti dengan kata cocok ditandai, ketuk hasil lompat
ke ayatnya. Hasil dibatasi 30 per muatan dan ditambah bertahap, kata
kosong, terlalu pendek, atau tidak ketemu pesannya jelas. Belum dites
di HP Yaff.

## Tasbih dan khatam 15 Des 2026

Halaman Tasbih dibuka dari Akses cepat Beranda. Tasbih
penghitung besar gampang diketuk dengan getar halus tiap ketuk bila
HP mendukung, target 33, 99, 100, atau bebas, tanda target tercapai,
label dzikir diketik sendiri pengguna dan bawaan kosong, hitungan
tersimpan lokal, riwayat ketukan hari ini, mundur 1, dan ulang dari
awal dengan konfirmasi. Aplikasi tidak menyediakan daftar dzikir,
doa, atau Asmaul Husna karena data JSON dari Yaff belum ada.

Khatam ringkas di kanan judul Al-Qur'an, halaman khatam sendiri
dihapus: persen progres, sisa hari, batang progres, pilih target
30, 60, atau 90 hari, dan perkiraan ayat per hari, tanpa bacaan
berlebih. Progres dari tanda terakhir dibaca yang benar-benar
ditandai pengguna. Data tersimpan lokal. Belum dites di HP Yaff.

## Koreksi 15 Des 2026 sore

Atas tes HP Yaff: tombol Berhenti azan hanya tampil pas azan
benar-benar bunyi, ditekan langsung berhenti dan muncul tulisan
"Azan berhenti." sebentar. Tulisan alarm azan dipangkas singkat.
Jadwal salat balik rapi seperti semula, saklar azan kecil di kanan
jam, dan Imsak ditambah dari data Aladhan yang sama. Kiblat menu
sendiri dari Akses cepat Beranda dengan sensor kompas native
Android (rotation vector, cadangan accelerometer dan magnetometer)
supaya cepat kebaca di MIUI, DeviceOrientation hanya cadangan web.
Warna ijo stabilo diganti khaki sedang termasuk bentuk latarnya.
Navigasi bawah hanya ciut dari gestur geser pengguna beneran,
bukan event scroll dari muat data atau perubahan layout, dan blur
kacanya ditambah dengan latar kaca lebih tembus supaya blur
kelihatan. Belum dites di HP Yaff.

Koreksi berikutnya 15 Des 2026: menu Kiblat menulis singkat
dukungan kompas HP, "Kompas aktif." bila sensor jalan, "HP ini
tidak mendukung kompas. Sudut kiblat tetap tampil di atas." bila
tidak ada sensor seperti Redmi 10C tanpa magnetometer, izin
ditolak dan tidak terbaca juga disebut sebabnya singkat.
Navigasi bawah tidak lagi naik pas ngetik: akar masalahnya
adjustPan menggeser seluruh jendela ke atas, sekarang
adjustNothing dan interactive-widget overlays-content, keyboard
menimpa isi dan navigasi diam di bawah tertutup keyboard, kolom
ketik digeser masuk saat fokus, navigasi tidak ciut selama
keyboard terbuka. Gunakan lokasi saya diperbaiki lagi: izin
perkiraan Android dan MIUI yang hanya memberi
ACCESS_COARSE_LOCATION sekarang diterima, sebelumnya Capacitor
menganggap alias izin gagal kalau tidak semua izin diberikan
sehingga lokasi selalu ditolak. Provider yang menyala dicoba
semua sesuai izin, timeout 30 detik, cadangan lokasi terakhir
seminggu, nama wilayah Geocoder dibatasi 3,5 detik supaya tombol
tidak menggantung, pesan gagal menyebut sebabnya. Jadwal salat
menampilkan zona waktu wilayah singkat di dekat nama wilayah,
WIB WITA WIT untuk Indonesia dan UTC+ sekian untuk daerah lain
seperti Mekkah UTC+3, dari meta Aladhan. Wilayah manual kota dan
negara luar negeri jalan dengan metode Kemenag yang sama,
jadwal, zona waktu, kiblat dari koordinat wilayah, hitung mundur,
dan alarm azan ikut jam daerah wilayah itu, bukan jam HP. Belum
dites di HP Yaff.

## Semua video acuan 15 Des 2026 malam

Atas perintah Yaff lanjut semua yang di 7 video acuan, Kiblat
sudah jadi sebelumnya dan tidak diubah. Warna ikut khaki
Alqurany, tulisan singkat jelas untuk orang tua.

- Tasbih Digital: preset persis enam yang terlihat di video
  (Subhanallah, Alhamdulillah, Allahu Akbar, Astaghfirullah,
  La ilaha illallah, Shalawat Nabi), angka besar, label dzikir,
  tombol TAP bulat besar, RESET dan Mundur 1, target 33/99/100/
  bebas, label ketik sendiri tetap bisa. Ikon riwayat membuka
  dialog Riwayat Tasbih, sesi masuk riwayat saat RESET atau
  ganti preset, kosong tampil Belum ada riwayat.
- Beranda kotak warna khaki: Assalamu'alaikum, Semoga harimu
  penuh berkah, tanggal dan Hijriah, kartu salat berikutnya,
  tombol Terakhir Baca dan Digital Tasbih, kotak besar
  Al-Qur'an, Jadwal Salat, Kiblat, kotak kecil Tasbih dan
  Pengaturan. Isinya menu yang sudah ada, tidak ada menu kosong
  seperti Temani Ibadah atau Bersedekah dari video. Terakhir
  Baca membuka dialog Lanjut Membaca: Surat - Ayat, Halaman,
  Pilih mode Surah/Juz/Halaman yang diketuk langsung lanjut
  membaca dari tanda terakhir dengan mode itu, Riwayat membuka
  dialog Riwayat Bookmark dari bookmark lokal, Tutup.
- Jadwal Salat: baris waktu salat wajib diketuk membuka dialog
  Pengaturan Subuh/Zuhur/Asar/Magrib/Isya berisi saklar Suara
  Adzan, Notifikasi Salat, Getar, tombol Tutup. Ikon speaker di
  kanan jam menunjukkan suara nyala atau mati. Bawaan suara
  mati, notifikasi dan getar nyala, simpanan saklar lama
  dibaca sebagai suara. Native: kanal notifikasi getar dan
  tanpa getar terpisah, notifikasi mati tapi getar nyala
  berarti getar saja, izin VIBRATE ditambah. Suara nyala tetap
  notifikasi foreground selama azan bunyi. Jadwal bulanan:
  tombol Jadwal bulanan, Bulan Lalu dan Bulan Depan, tabel
  Tgl, Hijriah, Imsak, Subuh, Terbit, Zuhur, Asar, Magrib,
  Isya dari Aladhan calendar metode Kemenag, hari ini ditandai,
  disimpan per bulan. Pilih Provinsi: dialog cari 38 provinsi,
  ketuk mengisi wilayah ibu kotanya.
- Daftar Al-Qur'an: tab Surah, Juz, Halaman, Bookmark. Juz
  rentangnya tampil, misalnya Al-Fatihah: 1 - Al-Baqarah: 141.
  Halaman 1 sampai 604 mushaf Madinah, rentang ayatnya tampil,
  ketuk membuka ayat awal halaman. Batas halaman dari metadata
  Tanzil Project lisensi CC BY, sumber yang sama dengan batas
  juz, diunduh saat build oleh scripts/fetch-pages.mjs ke
  public/data/pages.json (gitignore, dibundel APK), script
  berhenti kalau tidak persis 604 halaman urut dari 1:1.
  Halaman 1 sampai 9 cocok dengan video acuan. Cari surah atau
  terjemahan: hasil Terjemahan berkelompok di bawah daftar
  surah, ketuk lompat ke ayat, Cari ayat lengkap tetap di
  bawah cari surah.

Lint, typecheck, 84 tes 13 file, build web lolos termasuk
unduh data halaman 604. Java AdhanService, AdhanReceiver,
AdhanScheduler lolos javac terhadap android.jar SDK 37 dengan
stub R dan MainActivity. Belum terbukti di HP Yaff: rasa TAP
dan riwayat tasbih, kotak Beranda dan dialognya, dialog
pengaturan per salat dan getar notifikasi di MIUI, tabel
bulanan digeser menyamping, Pilih Provinsi, daftar Halaman
604 baris digeser, dan hasil Terjemahan saat ngetik.

Koreksi tampilan sesudah 0.18.0, belum dirilis:

- Penanda tab Surah/Juz/Halaman/Bookmark pas satu tab, tidak
  lagi dobel menutupi tulisan Halaman.
- Garis scroll khaki di kiri halaman baca menunjukkan posisi
  baca.
- Mode baca per Halaman: strip Hal 1 sampai Hal 604 di atas
  bisa digeser, isi ayat per halaman mushaf menyusul halaman
  berikutnya saat digeser ke bawah, penanda Halaman di tengah
  dengan garis, nama surah dan bismillah di awal surah.
  Khusus mode Halaman kapsul surah melayang tidak tampil,
  mode Surah tetap seperti sebelumnya. Cari di toolbar mode
  ini mencari nomor halaman, murotal bisa lintas surah.
- Kepala Alqurany menyusut ke kanan di Kiblat, tombol kembali
  di atas kiri, Kiblat muat satu layar tidak bisa di-scroll.
- Navigasi bawah selalu bisa pindah menu langsung dari
  Kiblat, Tasbih, dan halaman lain. Akar masalah lama:
  subhalaman tab-nya tetap Beranda, jadi pencet Beranda tidak
  mengubah apa pun dan subhalaman tetap terbuka.
- Beranda: kartu Terakhir Baca dan tombol Digital Tasbih
  dobel dihapus, tombol Terakhir Baca tinggal satu, isi naik
  dan muat satu layar tidak bisa di-scroll.

Lint, typecheck, 85 tes 13 file, build web lolos. Belum
terbukti di HP Yaff: tab pas, garis scroll, mode Halaman dan
stripnya, Kiblat dan Beranda muat satu layar di Redmi 10C,
dan navigasi bawah dari Kiblat serta Tasbih.

Koreksi lanjutan sesudah 0.19.0, belum dirilis:

- Pemutar murotal diturunkan sedikit pas di atas navigasi bawah,
  lebarnya dikunci selebar halaman baca supaya tulisan tidak
  kepotong kiri. Pas murotal play, strip Hal, kapsul surah, dan
  toolbar mengecil supaya ayat lebih kelihatan.
- Jadwal bulanan seperti foto acuan: kepala bulan, Bulan Lalu
  dan Bulan Depan, tabel Tgl, Hijriah, Imsak, Subuh, Terbit,
  Zuhur, Asar, Magrib, Isya, baris selang-seling, hari ini
  ditandai, warna khaki Alqurany.
- Gunakan lokasi saya: nama daerah selalu dicari ulang dari
  koordinat baru, kolom wilayah dan negara ikut diperbarui,
  kata Kecamatan dibuang, cukup Binjai Barat atau Medan Barat.
  Cache jadwal koordinat sekarang dikunci koordinat, bukan nama,
  supaya nama dan jadwal lama tidak menimpa lokasi baru.
- Menu Salat jadi Jadwal Shalat dengan ikon kalender, lokasi
  saya, dan pin di atas kanan. Kalender membuka jadwal bulanan,
  lokasi saya memakai lokasi, pin membuka Pilih Negara lalu
  provinsi atau daerah mengikuti negara itu. Indonesia tetap
  38 provinsi dan ibu kotanya, negara lain daerah tingkat
  pertama dari Countries States Cities Database lisensi ODbL
  v1.0, diunduh saat build oleh scripts/fetch-regions.mjs ke
  public/data/regions.json (gitignore, dibundel APK), atribusi
  tampil di dialog dan Pengaturan. Nama kota dan tanggal
  Hijriah tampil di kartu jadwal.
- Menu Al-Qur'an: Terakhir baca pindah di bawah judul
  Al-Qur'an, judul dinaikkan sedikit, khatam ringkas tetap di
  kanan.

Lint, typecheck, 88 tes 14 file, build web lolos termasuk
unduh data negara 250 negara dan 4.065 daerah. Java
LocationPlugin lolos javac terhadap android.jar SDK 37 dan
Capacitor. Belum terbukti di HP Yaff: pemutar tidak menutupi
ayat dan kepala bacaan mengecil pas play, tabel bulanan,
nama kota berubah sesudah lokasi saya di MIUI, ikon Jadwal
Shalat, Pilih Negara dan daerahnya, dan posisi Terakhir baca.

Koreksi lanjutan sesudah 0.20.0, belum dirilis:

- Murotal auto-scroll: ayat yang bunyi digeser ke atas jadi
  ayat paling atas, bukan tengah, arti panjang pun kelihatan
  dari atas. Berlaku pemutar biasa dan mode latar belakang.
- Kartu jadwal hitam tidak bertumpuk lagi. Akar masalahnya grid
  dua kolom, tanggal dan jam besar masuk kolom kanan sempit
  lalu menimpa nama lokasi dan tulisan Berikutnya. Sekarang
  nama lokasi, tanggal Hijriah, WIB atau UTC, Berikutnya, jam
  salat, dan hitung mundur tiap baris sendiri selebar kartu,
  kartu dikecilkan ruang kosongnya.
- Kalender jadwal bulanan muat selebar layar, tidak ke-zoom dan
  tidak geser menyamping, tanggal dan Hijriah dipendekkan.
  Cubitan dua jari memperbesar tabelnya saja, satu jari
  menggeser saat besar, ketuk dua kali balik normal.
- Kepala Alqurany tetap melayang, pas di-scroll mengecil
  seperti navigasi bawah, animasi tetap ada, isi menu tidak
  ketutup kapsul besar.
- Tiga ikon Jadwal Shalat kalender, lokasi saya, dan pin
  melayang dalam kapsul kaca lengket di kanan atas, tetap
  kelihatan pas di-scroll.
- Tombol Jadwal bulanan dan kartu Wilayah dihapus karena sudah
  ada ikonnya. Isi wilayah manual tetap bisa dari ikon pin,
  di dialog Pilih Negara bagian bawah.
- Terakhir baca di bawah judul Al-Qur'an lebih kecil, satu
  baris: Terakhir baca At-Taubah ayat 2.
- Garis scroll halaman baca bisa ditekan dan ditarik buat
  geser cepat, tekan di luar batang lompat ke posisi itu.
- Dialog Lanjut Membaca ada transisi masuk dan keluar halus,
  Kurangi Animasi menutup langsung tanpa menunggu.

Lint, typecheck, 88 tes 14 file, build web lolos. Belum
terbukti di HP Yaff: ayat murotal paling atas, kartu jadwal
rapi, cubitan kalender, kepala mengecil pas scroll, ikon
melayang lengket, manual dari pin, Terakhir baca satu baris,
tarik garis scroll, dan transisi dialog.

Koreksi lanjutan sesudah 0.21.0, belum dirilis:

- Kartu Notifikasi azan, Tes azan Subuh, dan Tes azan biasa
  dihapus dari menu Salat. Alarm azan tetap jalan, pengaturan
  Suara Adzan, Notifikasi Salat, dan Getar per salat tetap di
  dialog ketuk baris jadwal, tombol izin notifikasi dan alarm
  tepat waktu tampil di dialog itu bila izin belum diberikan.
  Berhenti azan dari notifikasi azan. Menu Salat muat satu
  layar tidak di-scroll, daftar jam mengisi sisa ruang.
  Kalender bulanan terbuka tetap bisa di-scroll.
- Ikon kalender, lokasi saya, dan pin sejajar judul Jadwal
  Shalat di atas kartu hitam, tidak menutupi kartu. Kepala
  Jadwal Shalat lengket di bawah kepala Alqurany pas halaman
  masih bisa di-scroll.
- Kepala Alqurany pas di-scroll menyusut jadi satu tombol
  kecil berisi logo saja seperti navigasi bawah yang menyusut,
  di kanan menu lain dan di kiri Beranda. Ketuk membesar lagi,
  scroll turun lagi menyusut lagi.
- Judul Al-Qur'an naik sedikit. Terakhir baca di bawahnya dua
  baris kecil: Terakhir baca, lalu Surah At-Taubah ayat 2.
- Tasbih muat satu layar tidak bisa di-scroll. Kembali ke
  Beranda tombol panah pojok atas kiri, kolom Atau tulis
  dzikir sendiri di bawah enam pilihan tasbih, angka dan
  tombol TAP mengikuti tinggi layar, target 33, 99, 100, Bebas
  tetap di atas navigasi bawah.

- Murotal latar belakang tidak mati lagi pas pindah menu.
  Akar masalahnya cleanup komponen halaman baca menghentikan
  service native tiap komponen lepas, padahal pindah ke
  Pengaturan atau Salat melepas komponen itu. Sekarang mode
  latar belakang tetap bunyi walau pindah menu mana pun dan
  ganti surah yang dibuka, berhenti hanya bila tombol Latar
  belakang dimatikan, Berhenti ditekan, atau surah selesai.
  Balik ke halaman baca, snapshot keadaan native memulihkan
  pemutar, tombol Latar belakang nyala, dan ayat yang sedang
  bunyi, kontrol Jeda, Sebelumnya, Berikutnya, Berhenti
  nyambung lagi termasuk bila surah yang dibuka beda dengan
  yang bunyi. Berhenti dari notifikasi atau surah selesai
  membersihkan pemutar lewat tanda active di keadaan native.

Lint, typecheck, 88 tes 14 file, build web lolos, Java
Murotal lolos javac terhadap android.jar SDK 37 dan
Capacitor. Belum terbukti di HP Yaff: Salat dan Tasbih
benar-benar muat satu layar di Redmi 10C, kepala menyusut
jadi tombol kecil dan ketuk membesar, ikon sejajar judul
tidak menutupi kartu, Terakhir baca dua baris, dan murotal
latar belakang tetap bunyi pindah Pengaturan dan Salat lalu
kontrolnya nyambung lagi balik ke Al-Qur'an.

Koreksi lanjutan sesudah 0.22.0, belum dirilis:

- Pindah menu ke Al-Qur'an tidak nyendat dan tidak dobel.
  Akar masalahnya dari video Yaff: tiap pindah ke Al-Qur'an
  komponennya dibuat ulang, tujuh query SQLite jalan lagi,
  layar Membuka data lokal tampil kosong, lalu daftar 114
  surah muncul sekaligus sementara transisi kepala dan
  indikator navigasi membeku di tengah jalan. Sekarang menu
  Al-Qur'an tetap terpasang sesudah pertama dibuka dan
  disiapkan diam-diam sesudah Beranda tampil, pindah menu
  tinggal menampilkan yang sudah jadi. Aturan murotal sama:
  tanpa mode latar belakang pindah menu menjeda audio web,
  mode latar belakang native tetap bunyi.
- Judul Jadwal Shalat dan ikon kalender, lokasi saya, pin
  normal saja di atas kartu hitam. Tidak lengket, tidak
  melayang, tanpa kapsul kaca, tidak menimpa kartu.
- Kalender jadwal bulanan dibuka seperti masuk menu baru
  sendiri dengan tombol kembali ke Jadwal Shalat, bukan
  nempel di bawah jadwal harian. Tidak ada tombol atau kotak
  kalender baru di Beranda. Tombol kembali Android menutup
  kalender dulu, pindah menu lewat navigasi bawah juga
  menutupnya.
- Judul Al-Qur'an dinaikkan. Terakhir baca tepat di bawah
  judul dua baris tulisan biasa tanpa pill atau kartu:
  Terakhir baca, lalu Surah At-Taubah ayat 2. Khatam di
  kanan diturunkan secukupnya supaya kepala Alqurany yang
  melayang tidak menutupinya.
- Tombol kecil kepala Alqurany pas menyusut tidak bisa
  dipencet. Membesar lagi sendiri pas scroll ke atas,
  menyusut pas scroll ke bawah, dari gestur scroll pengguna.

Lint, typecheck, 88 tes 14 file, build web lolos. Belum
terbukti di HP Yaff: pindah menu mulus tidak dobel, judul
Jadwal Shalat normal, kalender menu sendiri, Terakhir baca
dua baris dan khatam tidak ketutup kepala, kepala menyusut
dan membesar dari scroll saja.

Koreksi sesudah 0.23.0, lokal belum rilis:

- Kepala Alqurany di tempat asalnya saja di atas halaman,
  tidak melayang menimpa isi menu. Kepala menempati slot tetap
  di atas isi, kapsulnya mengecil di slot yang sama pas scroll
  ke bawah dan membesar lagi pas scroll ke atas, dari gestur
  scroll pengguna. Tidak bisa dipencet. Menu selain Beranda
  kapsulnya di kanan slot yang sama. Halaman baca slot kepala
  hilang karena ada kapsul surah sendiri. Khatam di menu
  Al-Qur'an tidak perlu diturunkan lagi.
- Tanggal kalender jadwal bulanan seperti video acuan Yaff:
  satu baris Sel, 15 Des dan Hijriah 6 Rajab 1448 H. Tabel
  lebar digeser menyamping seperti video, tidak dipaksa muat
  selebar layar sampai tanggal dan Hijriah bertumpuk. Nama
  bulan Hijriah ejaan Indonesia, misalnya Jumadil Akhir dan
  Rajab, dari nama Inggris Aladhan. Cubitan memperbesar tetap
  jalan.
- Ukuran huruf bawaan pengguna baru: Arab 39px, terjemahan
  14px. Pilihan tersimpan pengguna lama dibaca apa adanya,
  tidak ditimpa.

Lint, typecheck, 88 tes 14 file, build web lolos. Belum
terbukti di HP Yaff: kepala di tempat asal mengecil dan
membesar pas scroll tanpa menimpa isi, tanggal kalender rapi
satu baris dan geser menyamping, ukuran huruf bawaan di
pemasangan baru.

Koreksi sesudah 0.24.0, lokal belum rilis:

- Batas atas slot kepala dihapus. Isi menu mengalir sampai
  atas seperti sebelumnya dan lewat di bawah kepala kaca pas
  di-scroll, daftar surah dan judul Jadwal Shalat tidak
  kepotong lagi.
- Kepala Alqurany besar di posisi semula pas paling atas.
  Begitu scroll turun menyusut kecil logo saja dan tetap
  kecil selama scroll ke atas maupun ke bawah, cuma balik
  besar pas sudah paling atas lagi. Tidak bisa dipencet,
  blur kaca tetap. Kecilnya di kiri di Beranda dan di kanan
  di menu lain, tidak menutupi ikon Jadwal Shalat.

Lint, typecheck, 88 tes 14 file, build web lolos. Belum
terbukti di HP Yaff: isi tidak kepotong di atas, kepala
tetap kecil scroll naik turun dan besar lagi cuma di paling
atas, Beranda dan Salat tetap muat satu layar.

## Perbaikan crash buka aplikasi 16 Des 2026

Sesudah 0.25.0 aplikasi keluar sendiri sesaat sesudah Beranda
tampil, berulang tiap dibuka. Akar paling mungkin penjadwalan
alarm azan otomatis saat aplikasi dibuka: AdhanScheduler
cancelStored memanggil AlarmManager.cancel dengan hasil
PendingIntent FLAG_NO_CREATE, yang null bila PendingIntent sudah
tidak ada di sistem sesudah pembaruan, restart, atau aplikasi
dihentikan paksa MIUI. cancel(null) melempar
NullPointerException tidak tertangkap, proses mati, dan simpanan
alarm belum sempat ditimpa sehingga crash berulang di tempat yang
sama. Sekarang PendingIntent null dilewati, dan AdhanPlugin
schedule, cancelAll, getStatus mengubah kegagalan native jadi
penolakan panggilan, bukan crash.

Pengaman lain: akses SQLite diantrekan satu-satu supaya Beranda,
menu Al-Qur'an yang disiapkan di latar, dan penjadwalan azan tidak
tumpang tindih di koneksi yang sama. Seed bundel jalan lagi bila
penanda ada tapi isi kepotong atau rusak, hanya tabel isi bundel
yang dihapus, bookmark, tanda terakhir baca, dan riwayat tidak
disentuh. Pengaturan tersimpan rusak kembali ke bawaan per kolom.
Menu Al-Qur'an dibungkus batas error dengan tombol Coba lagi,
gagal tampil tidak menjatuhkan Beranda dan data tidak dihapus.

## Panduan Shalat 16 Des 2026

Menu Panduan Shalat dibuka dari tombol di Beranda, di samping
Terakhir Baca, Beranda tetap muat satu layar. Tampilannya seperti
screenshot Yaff: judul, tombol kembali, kolom Cari panduan,
kategori, dan kotak dua kolom, tapi warnanya tetap khaki Alqurany
variasi lembut, bukan pastel screenshot. Nama kotak memakai ejaan
screenshot persis, Shalat dan Dzuhur di kotak, Zuhur di kotak
Jamak. Pencarian menyaring kotak. Kembali dari isi ke daftar,
kembali dari daftar ke Beranda, tombol kembali Android sama,
navigasi bawah tetap bisa pindah menu langsung.

Isinya 35 panduan dalam empat kategori. Dasar & Wudhu: Panduan
Wudhu dan Bacaan Shalat. Shalat Fardhu: Subuh, Dzuhur, Ashar,
Maghrib, Isya, Jum'at. Shalat Sunnah: Dhuha, Tahajud, Tarawih,
Witir, Idul Fitri, Idul Adha, Gerhana Matahari (Kusuf), Gerhana
Bulan (Khusuf), Jenazah Laki-laki, Jenazah Perempuan, Tahiyatul
Masjid, Qabliyah Subuh, Qabliyah Dzuhur, Ba'diyah Dzuhur, Qabliyah
Ashar, Ba'diyah Maghrib, Qabliyah Isya, Ba'diyah Isya, Hajat,
Taubat, Istikharah. Jamak & Qashar: Jamak Taqdim dan Takhir
Zuhur-Ashar, Jamak Taqdim dan Takhir Maghrib-Isya, Qashar, Jamak
Qashar.

Tiap halaman isi singkat seperti acuan Yaff: Niat Arab latin
arti, lalu Tata Cara poin bullet pendek 3 sampai 6 poin. Panduan
Wudhu: Niat Berwudhu, Langkah Berwudhu bernomor singkat dengan
jumlah, Doa Setelah Berwudhu. Bacaan Shalat: bacaan tiap gerakan
Arab latin arti, takbir, doa iftitah, ta'awudz, Al-Fatihah dan
surah pendek disebut namanya saja tanpa mengetik ulang ayat,
ruku, iktidal, sujud, duduk antara dua sujud, tahiyat awal,
tahiyat akhir dan shalawat, doa sebelum salam, dan salam.
Subuh menyertakan doa qunut. Jum'at khutbah dulu lalu dua
rakaat. Jenazah empat takbir tanpa ruku sujud, niat laki-laki
dan perempuan dibedakan. Idul Fitri dan Idul Adha takbir
tambahan tujuh pada rakaat pertama dan lima pada rakaat kedua.
Gerhana dua rakaat dengan dua ruku tiap rakaat. Jamak niat kedua
shalatnya Arab latin arti, syarat perjalanan singkat, urutan
tidak diselingi lama, qashar hanya shalat empat rakaat jadi
dua, Maghrib dan Subuh tidak diqashar. Judul bagian dan latin
warna aksen khaki, Arab besar rata kanan. Sumber kecil di pojok
kanan akhir halaman isi, misalnya Sumber: Kemenag, tanpa link.

Isi ibadah bacaan umum mazhab Syafi'i di Indonesia, bukan
karangan, dicek ke Kemenag, MUI, dan NU Online. Teks ayat
Al-Qur'an yang sudah ada tidak diubah.

Koreksi 16 Des 2026 malam: tombol kembali daftar dan isi
panduan melayang berbentuk panah, tetap terlihat pas scroll,
judul digeser kanan supaya tidak ketutup. Kembali dari isi ke
daftar memulihkan posisi scroll daftar terakhir. Kalimat dan
catatan berlebih dihapus dari semua panduan, isi tinggal niat,
bacaan, dan tata cara singkat. Dhuha minimal 2 rakaat, boleh 4,
6, 8, sampai 12, salam tiap 2 rakaat. Tarawih salam tiap 2
rakaat dan salam tiap 4 rakaat dua-duanya ditulis, niat dua dan
empat rakaat ditampilkan, jumlah umum 8 atau 20 lalu Witir.
Witir pilihan 1 rakaat saja, atau 2 rakaat salam lalu 1 rakaat,
niat dua dan satu rakaat dua-duanya Arab latin arti. Shalat Id
catatan tanpa azan dan iqamah dihapus, bacaan di antara takbir
tambahan Subhanallah walhamdulillah wa la ilaha illallah wallahu
akbar ditambahkan Arab latin arti untuk rakaat pertama dan
kedua, sumber MUI. Animasi kepala Alqurany pas pindah dari
Beranda ke Al-Qur'an dan Salat dikembalikan, isi kapsul bergeser
beranimasi ke kanan, bukan loncat. Kepala tetap kecil selama
scroll dan besar lagi di paling atas. Background organik tidak
diubah.

Data di src/lib/panduan.ts, tampilan di src/features/Panduan.tsx,
tes data di src/lib/panduan.test.ts. Lint, typecheck, 106 tes 16
file, dan build web lolos. Belum terbukti di HP Yaff: tombol
kembali melayang tidak menutupi bacaan, posisi scroll daftar
pulih, animasi kepala pindah menu terasa mulus, dan isi baru
terbaca jelas.

## Bersedekah 16 Des 2026

Kotak Al-Qur'an dan Kiblat di Beranda dikecilkan jadi tiga baris
kotak, Bersedekah di bawah Kiblat, Beranda tetap satu layar.
Halaman Bersedekah kartu lebar khaki lembut, logo resmi tiap
lembaga di kotak putih kiri, tombol kembali melayang panah.
Logo diambil dari situs resmi lembaganya, dikecilkan, ditanam
sebagai data URI di src/lib/sedekah.ts supaya terbundel offline.
Jajan Admin logonya logo Alqurany sendiri.
Isi urut Baznas, Kitabisa, Dompet Dhuafa, Rumah Yatim, Lazismu,
Jajan Admin. Ketuk kartu membuka halaman resmi lembaganya di
browser luar: baznas.go.id/infak, kitabisa.com,
digital.dompetdhuafa.org, rumahyatim.org, donasi.lazismu.org.
Jajan Admin belum ada Saweria, kartunya tampil Segera dan belum
bisa dibuka. Data di src/lib/sedekah.ts, tampilan di
src/features/Sedekah.tsx, tes di src/lib/sedekah.test.ts.
Lint, typecheck, 110 tes 17 file, dan build web lolos. Belum
terbukti di HP Yaff: Beranda tetap satu layar, logo kartu jelas
tidak gepeng di tema terang dan gelap, dan link benar terbuka
di browser luar.

## Titik tiga dan Tentang Aplikasi 16 Des 2026

Beranda kanan atas ada titik tiga. Panelnya berisi Bagikan
aplikasi dan Tentang Aplikasi, menutup ketuk di luar dan tombol
kembali Android. Bagikan memakai lembar bagikan bawaan HP
dengan teks singkat dan link rilis GitHub. Tentang Aplikasi
dialog berisi versi dan sumber ringkas: Al-Qur'an Kemenag lewat
EQuran.id terbundel offline, font LPMQ Isep Misbah, tajwid
anotasi cpfair terverifikasi dan warna waqaf Pedoman Tajwid
Sistem Warna LPMQ, murotal EQuran.id, jadwal Aladhan metode
Kemenag, juz dan halaman Tanzil, negara dan wilayah Countries
States Cities Database, panduan shalat Kemenag dan MUI, link
Bersedekah situs resmi lembaganya. Kartu Tentang di Pengaturan
dihapus. Pengaturan dirapikan jadi Tampilan, berisi tema,
navigasi bawah, kurangi transparansi dan animasi, dan Bacaan,
berkelompok Huruf, Murotal, Tajwid. Isi pengaturan lain tetap.

## UI Beranda lavender 16 Des 2026

Beranda mengikuti gambar Yaff: latar lavender muda gelombang
ungu lembut, siluet masjid kubah menara buatan SVG sendiri di
kanan atas, kapsul Alqurany kiri atas dengan logo kubah kuning
rehal merah, kapsul titik tiga kanan atas menggantikan ikon
cari dan pengaturan di gambar. Titik tiga tetap membuka panel
Bagikan aplikasi dan Tentang Aplikasi. Tanggal dan Hijriah
kecil di atas Assalamu'alaikum besar. Kartu salat berikutnya
biru ungu gelap gradasi, siluet masjid samar, panah kanan,
ketuk ke menu Salat, wilayah belum dipilih kartunya mengajak
pilih lokasi. Baris Terakhir Baca menampilkan surah dan ayat
terakhir dan membuka Lanjut Membaca, Panduan Shalat membuka
panduan. Akses cepat enam kotak dua kolom pastel: Al-Qur'an
biru lavender, Jadwal Salat ungu muda, Kiblat biru muda,
Tasbih pink, Bersedekah oranye muda, Pengaturan ungu lavender,
ikon lingkaran gelap, nama, panah kanan. Beranda muat satu
layar, teks gelap jelas untuk orang tua. Menu lain hanya aksen
indigo seperlunya, tema gelap indigo tetap terbaca, kepala
tetap kecil selama scroll dan besar di paling atas, animasi
pindah menu tetap. Lint, typecheck, 110 tes 17 file, dan build
web lolos. Belum terbukti di HP Yaff: Beranda benar muat satu
layar di Redmi 10C, siluet dan gelombang tidak menutupi
tulisan, kapsul titik tiga pas, dan tema gelap enak dibaca.

## Perbaikan Beranda dan legenda 16 Des 2026 malam

Dari screenshot HP Yaff: titik tiga di kapsul kanan atas Beranda
dibuat mendatar ke samping. Panel Bagikan aplikasi dan Tentang
Aplikasi dikecilkan ramping sekitar 220px di bawah titik tiga,
logo dan nama besar di panel dihapus, animasi muncul halus dari
sudutnya. Titik tiga selalu di sisi berlawanan kapsul Alqurany:
Beranda kapsul kiri titik tiga kanan, menu lain kapsul kanan
titik tiga kiri, gesernya beranimasi mengikuti kapsul pas pindah
menu, panel mengikuti sisi titik tiga. Halaman baca tidak ada
titik tiga, kapsul surah sendiri tetap.

Ikon menu dibuat beda-beda dan lebih hidup: Bagikan dan Tentang
di lingkaran warna beda, kotak akses cepat Al-Qur'an buku terbuka
bergaris, Jadwal Salat jam berjarum dan tanda jam, Kiblat kompas
jarum dua warna, Tasbih untaian manik melingkar berjumbai,
Bersedekah hati berhighlight, Pengaturan gir berporos. Lingkaran
ikon tetap beda warna tiap kotak, ikon putih jelas lebih besar.

Tulisan yang patah dirapikan: label salat berikutnya dan wilayah
satu baris, Terakhir Baca dengan surah dan ayatnya satu baris di
bawahnya, Panduan Shalat dan Jadwal Salat satu baris. Beranda
tetap satu layar.

Legenda tajwid tidak ada entri mim mati atau izhar syafawi, dan
kalimat penjelasan di bawah legenda tidak lagi menyebut mim
mati. Yang tetap idgham mimi dan ikhfa syafawi untuk mim sukun
yang memang ada hukumnya. Tes legenda ditambah di
src/lib/tajweed.test.ts.

Lint, typecheck, 111 tes 17 file, dan build web lolos. Belum
terbukti di HP Yaff: panel kecil tidak menutupi kepala dan kartu
salat, titik tiga mendatar dan pindah sisi beranimasi halus,
ikon terbaca beda, label satu baris muat, Beranda tetap satu
layar di Redmi 10C.

## Titik tiga hanya di Beranda 17 Des 2026

Dari screenshot HP Yaff, titik tiga dikecilkan lagi jadi kapsul
48x38 dengan titik mendatar kecil, diam di kanan atas Beranda
sejajar kapsul Alqurany, tidak melayang mengikuti scroll dan
tidak pindah sisi. Titik tiga hanya ada di Beranda, menu lain
tidak ada, aturan sisi berlawanan kemarin diganti aturan ini.
Panel Bagikan aplikasi dan Tentang Aplikasi tetap kecil ramping
di bawahnya. Kepala Alqurany tetap kecil selama scroll dan besar
di paling atas, animasi pindah menu tetap. Lint, typecheck, 111
tes 17 file, dan build web lolos. Belum terbukti di HP Yaff:
titik tiga kecil pas sejajar kapsul, panel tidak menutupi, dan
menu lain benar tanpa titik tiga di Redmi 10C.

## Isi Tentang Aplikasi 17 Des 2026

Dialog Tentang Alqurany memakai teks dari Yaff: penjelasan
singkat aplikasi, lalu Sumber Data berkelompok Al-Qur'an,
Mushaf dan Font Arab, Tajwid, Murottal, Jadwal Salat, Juz dan
Halaman, Negara dan Wilayah, Panduan Salat, dan Bersedekah.
Judul sumber tebal, isi di bawahnya, dialog bisa scroll, versi
dan tombol Tutup tetap. Tulisan Sumber kecil di akhir tiap isi
Panduan Shalat dihapus karena sudah ada di Tentang Aplikasi,
isi panduan lain tidak berubah.

## Logo tulisan dan UI krem 17 Des 2026

Logo diganti tulisan saja alqurany huruf kecil tebal modern, huruf arang hitam, huruf q kuning cerah ekor miring pendek, dipotong bersih dari acuan pilihan Yaff. Dipakai di ikon launcher persegi latar krem margin aman, splash, kepala Beranda tanpa nama dobel, Tentang, dan Jajan Admin. Tema gelap huruf jadi krem, q tetap kuning cerah. Beranda mengikuti gambar acuan dengan latar krem hangat gelombang lembut, siluet masjid kanan atas, kartu salat arang aksen kuning cerah, kotak akses cepat pastel hangat. Menu lain aksen diselaraskan, titik tiga kecil hanya Beranda dan navigasi tetap.

## Koreksi kepala, ikon, dan notifikasi update 17 Des 2026

Logo tulisan di kepala ikut kapsul bergeser ke kanan di menu selain Beranda, kecil selama scroll dan besar di paling atas. Tulisan di ikon launcher dikecilkan dengan margin aman lebih besar supaya utuh tidak kepotong tepi ikon bulat maupun kotak, splash ikut utuh.

Saat aplikasi dibuka dan ada internet, aplikasi mengecek rilis terbaru di GitHub AsepParker12/Qurany sekali saja. Kalau versinya lebih baru dari yang terpasang, pemberitahuan update tampil di dalam aplikasi dengan tombol Unduh update yang membuka link APK rilis terbaru di browser luar dan tombol Nanti untuk menutup. Sudah versi terbaru atau tidak ada internet, aplikasi diam saja.

## Logo dan UI navy emas 17 Des 2026

Logo diganti sesuai gambar Yaff: tulisan alqurany huruf kecil
tebal biru navy, q ekor miring pendek, ornamen bintang Islam
emas garis tipis di belakang huruf y dengan bintang kecil.
Dipakai di ikon launcher latar putih kebiruan margin aman,
splash, kepala Beranda tanpa kapsul, Tentang, dan Jajan Admin.
Tema gelap huruf jadi krem terang, ornamen emas tetap.

Beranda seperti gambar: latar putih kebiruan sangat muda,
titik tiga kecil kanan atas, tanggal dan Hijriah,
Assalamu'alaikum besar navy, kartu salat berikutnya navy
dengan masjid kubah emas, ornamen geometri, pil emas hitung
mundur, dan garis waktu Subuh Terbit Zuhur Asar Magrib Isya.
Terakhir Baca dengan garis kemajuan emas dan Panduan Shalat,
lalu enam kotak akses cepat putih kebiruan ornamen geometri
samar dengan ikon detail berwarna. Navigasi bawah putih,
aktif pil navy ikon dan tulisan emas, ikon Salat masjid kecil.
Menu lain diselaraskan navy, emas, dan putih kebiruan.

Koreksi corak 17 Des 2026: corak bintang besar diganti pola
geometri Islam kecil halus samar di sudut kanan kotak akses
cepat dan kartu salat saja, tidak menimpa nama menu dan panah.
Masjid kartu salat digeser ke kanan dan dikecilkan supaya
tidak menimpa nama salat dan jam, label wilayah dan tulisan
Terakhir Baca muat utuh tanpa kepotong. Tulisan di ikon
launcher dikecilkan lagi, margin aman lebih besar, utuh tidak
ketutup tepi ikon. Logo alqurany hanya di Beranda, menu lain
tanpa logo dan isinya naik ke atas tanpa ruang kosong.
Titik tiga Beranda tegak ke bawah tanpa lingkaran putih,
cukup titiknya saja, area ketuk tetap besar.

Corak disamakan lagi dengan gambar acuan 17 Des 2026: kotak
akses cepat dan kartu Terakhir Baca Panduan memakai kisi
bintang delapan kecil berulang, belah ketupat, dan garis
penghubung biru abu sangat tipis samar di sisi kanan yang
memudar ke kiri, Terakhir Baca juga ada gugus samar kiri
bawah seperti acuan. Kartu salat memakai jalinan bintang
delapan emas garis tipis isian teal samar di tepi kanan.
Tulisan, ikon, dan panah tetap di atas corak.
