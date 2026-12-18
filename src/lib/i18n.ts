// Bahasa aplikasi: Indonesia dan Inggris saja. Bawaan mengikuti
// bahasa HP: HP Indonesia jadi Indonesia, bahasa lain apa pun
// jadi Inggris. Di Pengaturan pilihannya Indonesia dan English
// saja; sekali dipilih manual, pilihan itu tersimpan dan dipakai
// terus.
//
// Tulisan menu diterjemahkan di sini. Isi Panduan Shalat
// diterjemahkan di panduan-en.ts dan halamannya dilewati di sini
// supaya Arab dan latinnya tidak ikut diubah. Ayat Arab, latin, dan arti ayat juga
// dilewati: arti berganti sumber datanya, bukan diterjemahkan di
// tampilan. Indonesia Kemenag, Inggris Saheeh International.

export type LanguageMode = "system" | "id" | "en";
export type Language = "id" | "en";

export function resolveLanguage(
  mode: LanguageMode,
  deviceLanguage: string | null | undefined,
): Language {
  if (mode === "id" || mode === "en") return mode;
  return (deviceLanguage ?? "").toLowerCase().startsWith("id") ? "id" : "en";
}

export function deviceLanguage(): string {
  try {
    return navigator.language || navigator.languages?.[0] || "";
  } catch {
    return "";
  }
}

// Nama arti surah Inggris yang umum. Nama latin surah tidak berubah.
export const SURAH_MEANING_EN: string[] = [
  "The Opener", "The Cow", "Family of Imran", "The Women", "The Table Spread",
  "The Cattle", "The Heights", "The Spoils of War", "The Repentance", "Jonah",
  "Hud", "Joseph", "The Thunder", "Abraham", "The Rocky Tract", "The Bee",
  "The Night Journey", "The Cave", "Mary", "Ta-Ha", "The Prophets",
  "The Pilgrimage", "The Believers", "The Light", "The Criterion",
  "The Poets", "The Ant", "The Stories", "The Spider", "The Romans",
  "Luqman", "The Prostration", "The Combined Forces", "Sheba", "The Originator",
  "Ya-Sin", "Those Who Set the Ranks", "The Letter Sad", "The Troops",
  "The Forgiver", "Explained in Detail", "The Consultation", "The Ornaments of Gold",
  "The Smoke", "The Crouching", "The Wind-Curved Sandhills", "Muhammad",
  "The Victory", "The Rooms", "The Letter Qaf", "The Winnowing Winds",
  "The Mount", "The Star", "The Moon", "The Most Merciful", "The Inevitable",
  "The Iron", "The Pleading Woman", "The Exile", "She Who Is Examined",
  "The Ranks", "Friday", "The Hypocrites", "Mutual Disillusion", "The Divorce",
  "The Prohibition", "The Sovereignty", "The Pen", "The Reality",
  "The Ascending Stairways", "Noah", "The Jinn", "The Enshrouded One",
  "The Cloaked One", "The Resurrection", "The Man", "The Emissaries",
  "The Tidings", "Those Who Drag Forth", "He Frowned", "The Overthrowing",
  "The Cleaving", "The Defrauders", "The Splitting Open", "The Constellations",
  "The Morning Star", "The Most High", "The Overwhelming", "The Dawn",
  "The City", "The Sun", "The Night", "The Morning Hours", "The Relief",
  "The Fig", "The Clot", "The Night of Decree", "The Clear Proof",
  "The Earthquake", "The Courser", "The Striking Hour", "Competition",
  "The Declining Day", "The Traducer", "The Elephant", "Quraysh",
  "Small Kindnesses", "Abundance", "The Disbelievers", "The Divine Support",
  "The Palm Fiber", "Sincerity", "The Daybreak", "Mankind",
];

const TEXT: Record<string, string> = {
  Beranda: "Home", "Al-Qur'an": "Qur'an", Salat: "Prayer", Pengaturan: "Settings",
  "Akses cepat": "Quick access", "Terakhir Baca": "Last Read", "Terakhir baca": "Last read",
  "Panduan Shalat": "Prayer Guide", "Jadwal Salat": "Prayer Times", "Jadwal Shalat": "Prayer Times",
  "Jadwal shalat": "Prayer times", Kiblat: "Qibla", Tasbih: "Tasbih", Bersedekah: "Give Charity",
  "Semoga harimu penuh berkah": "May your day be full of blessings",
  "SALAT BERIKUTNYA": "NEXT PRAYER", BERIKUTNYA: "NEXT", Berikutnya: "Next",
  Subuh: "Fajr", Terbit: "Sunrise", Zuhur: "Dhuhr", Asar: "Asr", Magrib: "Maghrib", Isya: "Isha",
  Imsak: "Imsak", "Bagikan aplikasi": "Share app", "Tentang Aplikasi": "About",
  "Tentang Alqurany": "About Alqurany", "Menu aplikasi": "App menu", Tutup: "Close",
  "Sumber Data": "Data Sources", "Mushaf dan Font Arab": "Mushaf and Arabic Font",
  Tajwid: "Tajweed", Murottal: "Recitation", Murotal: "Recitation",
  "Juz dan Halaman": "Juz and Pages", "Negara dan Wilayah": "Countries and Regions",
  "Panduan Salat": "Prayer Guide", "Update tersedia": "Update available",
  "Unduh update": "Download update", Nanti: "Later", Batal: "Cancel", Kembali: "Back",
  "‹ Kembali": "‹ Back", "Kembali ke Beranda": "Back to Home",
  "Kembali ke Jadwal Shalat": "Back to Prayer Times", "Buka navigasi": "Open navigation",
  "Navigasi utama": "Main navigation", "Navigasi bawah": "Bottom navigation",
  Tampilan: "Appearance", Tema: "Theme", Terang: "Light", Gelap: "Dark", Sistem: "System",
  "Sistem mengikuti tema terang atau gelap HP kamu.": "System follows your phone's light or dark theme.",
  "Menu tetap bisa dibuka dari Akses cepat Beranda.": "Menus stay reachable from Quick access on Home.",
  "Kurangi Transparansi": "Reduce Transparency", "Latar kaca jadi pekat, teks lebih jelas.": "Glass becomes solid, text is clearer.",
  "Kurangi Animasi": "Reduce Motion", "Gerakan layar dikurangi.": "Screen motion is reduced.",
  Bacaan: "Reading", Huruf: "Font", "Font Arab": "Arabic font",
  "LPMQ Isep Misbah font resmi Mushaf Standar Indonesia.": "LPMQ Isep Misbah is the official Indonesian Standard Mushaf font.",
  "Tampilkan arti": "Show translation", "Matikan untuk membaca Arab saja.": "Turn off to read Arabic only.",
  "Streaming dari EQuran.id, perlu internet.": "Streamed from EQuran.id, needs internet.",
  "Qari murotal": "Reciter", "Tajwid berwarna": "Coloured tajweed",
  "Ketuk bagian berwarna di ayat untuk penjelasan.": "Tap a coloured part of a verse for its explanation.",
  "Legenda warna tajwid": "Tajweed colour legend", "Tutup legenda warna": "Close colour legend",
  "Ketuk nama hukum di bawah ini, atau ketuk bagian berwarna di ayat, untuk melihat penjelasannya.":
    "Tap a rule name below, or tap a coloured part of a verse, to see its explanation.",
  "Warna tanda berhenti mengikuti pedoman tajwid warna LPMQ.":
    "Stop-mark colours follow the LPMQ tajweed colour guide.",
  "Membuka data lokal...": "Opening local data...", "Data lokal bermasalah": "Local data problem",
  "Menu ini gagal dibuka": "This menu failed to open", "Coba lagi": "Try again",
  "Data tersimpanmu tidak dihapus. Coba lagi, atau buka menu lain dulu.":
    "Your saved data is not deleted. Try again, or open another menu first.",
  "Bookmark dan tanda terakhir baca tidak dihapus.": "Bookmarks and your last-read mark are not deleted.",
  "Lanjut Membaca": "Continue Reading", "Pilih mode:": "Choose how to read:",
  Surah: "Surah", Juz: "Juz", Halaman: "Page", Bookmark: "Bookmarks", Riwayat: "History",
  "Riwayat Bookmark": "Bookmark History", "Belum ada riwayat bookmark.": "No bookmark history yet.",
  "Belum ada bookmark. Ketuk Bookmark di ayat yang mau disimpan.":
    "No bookmarks yet. Tap Bookmark on a verse you want to save.",
  "Cari surah atau terjemahan, atau lompat ke ayat 2:255": "Search surah or translation, or jump to verse 2:255",
  "Nama surah, nomor, atau 2:255": "Surah name, number, or 2:255",
  "Cari ayat": "Search verses", Terjemahan: "Translation",
  "Cari ayat dari kata Arab, latin, atau artinya": "Search verses by Arabic, transliteration, or meaning",
  "Contoh: pengasih, rahman, الرحمن": "Example: merciful, rahman, الرحمن",
  "Tutup pencarian": "Close search", "Menyiapkan pencarian...": "Preparing search...",
  "Ketik minimal 2 huruf.": "Type at least 2 letters.",
  "Ketik kata yang dicari, misalnya \"sabar\", \"rahman\", atau huruf Arabnya. Pencarian jalan offline dari data di aplikasi.":
    "Type a word to search, for example \"patience\", \"rahman\", or its Arabic letters. Search runs offline from data in the app.",
  "Data belum siap": "Data not ready", "Ayat gagal dimuat": "Verses failed to load",
  "Surah ini kosong di data lokal": "This surah is empty in local data",
  "Memuat ayat dari data lokal...": "Loading verses from local data...",
  "Memuat halaman...": "Loading page...", "Halaman baca": "Reading page",
  "Kontrol halaman baca": "Reading page controls", "Pilih surah": "Choose surah",
  "Pilih surah lain": "Choose another surah", "Surah sebelumnya": "Previous surah",
  "Surah berikutnya": "Next surah", "Halaman sebelumnya": "Previous page",
  "Halaman berikutnya": "Next page", "Pilih halaman mushaf": "Choose mushaf page",
  "Nama surah, geser dari kanan ke kiri untuk surah berikutnya":
    "Surah name, swipe right to left for the next surah",
  "Garis scroll, tarik untuk geser cepat": "Scroll line, drag for fast scrolling",
  "Pilihan ayat": "Verse options", "Putar ayat": "Play verse", "Tandai terakhir dibaca": "Mark as last read",
  Salin: "Copy", Bagikan: "Share", "Pilih teks": "Select text", Hapus: "Delete",
  "Terakhir dibuka": "Last opened", "Pemutar murotal": "Recitation player",
  "Ayat sebelumnya": "Previous verse", "Ayat berikutnya": "Next verse",
  Berhenti: "Stop", Jeda: "Pause", "Jeda murotal": "Pause recitation",
  "Terjemahan ayat ini tidak ada di data bundel.": "This verse's translation is not in the bundled data.",
  "Tutup penjelasan tajwid": "Close tajweed explanation",
  "Jadwal belum tersedia. Ketuk untuk pilih wilayah.": "Schedule not available yet. Tap to choose your region.",
  "Jadwal belum tampil. Ketuk ikon lokasi saya, atau ikon pin untuk pilih wilayah.":
    "No schedule yet. Tap the my-location icon, or the pin icon to choose your region.",
  "Buka jadwal salat lengkap": "Open full prayer times", "Jadwal bulanan": "Monthly schedule",
  "Jadwal Bulanan": "Monthly Schedule", "Memuat jadwal dari Aladhan...": "Loading schedule from Aladhan...",
  "Memuat jadwal bulanan...": "Loading monthly schedule...", "Bulan Depan ›": "Next Month ›",
  "‹ Bulan Lalu": "‹ Last Month", Tgl: "Date", Hijriah: "Hijri",
  "Gunakan lokasi saya": "Use my location", "Pilih Negara": "Choose Country",
  "Cari Negara": "Search country", "Cari Negara...": "Search country...",
  "Cari daerah": "Search region", "Cari daerah...": "Search region...",
  "Cari Provinsi...": "Search province...", "Memuat negara...": "Loading countries...",
  "Daerah negara ini tidak ada di data.": "This country's regions are not in the data.",
  "Atau isi manual:": "Or enter manually:", "Kota, misalnya Mekkah": "City, for example Makkah",
  "Negara, misalnya Arab Saudi": "Country, for example Saudi Arabia",
  "Nama wilayah": "Region name", Negara: "Country", "Simpan wilayah": "Save region",
  "Data negara dan daerah: Countries States Cities Database, lisensi ODbL v1.0.":
    "Country and region data: Countries States Cities Database, ODbL v1.0 licence.",
  "Suara Adzan": "Adhan Sound", "Notifikasi Salat": "Prayer Notification", Getar: "Vibrate",
  "Izinkan notifikasi": "Allow notifications", "Izinkan alarm tepat waktu": "Allow exact alarms",
  "Ke menu Salat": "Go to Prayer menu", "Pilih wilayah dulu di menu Salat.": "Choose your region in the Prayer menu first.",
  "Pilih wilayah dulu di Jadwal Shalat.": "Choose your region in Prayer Times first.",
  "SUDUT KIBLAT": "QIBLA ANGLE", "Kalibrasi Sensor": "Calibrate Sensor",
  "Gerakkan HP membentuk angka 8 di udara.": "Move your phone in a figure 8 in the air.",
  Selesai: "Done", "Izinkan kompas": "Allow compass",
  "HP ini tidak mendukung kompas. Sudut kiblat tetap tampil di atas.":
    "This phone has no compass. The qibla angle is still shown above.",
  "Izin kompas ditolak. Sudut kiblat tetap tampil di atas.":
    "Compass permission denied. The qibla angle is still shown above.",
  "Sensor kurang akurat, kalibrasi dulu.": "Sensor accuracy is low, calibrate first.",
  "Tasbih Digital": "Digital Tasbih", "Pilih dzikir": "Choose dhikr",
  "Atau tulis dzikir sendiri": "Or write your own dhikr", "Label dzikir sendiri": "Your dhikr label",
  "Target tasbih": "Tasbih target", Bebas: "Free", "Bebas tanpa target": "Free, no target",
  "Mundur 1": "Back 1", "Riwayat Tasbih": "Tasbih History", "Belum ada riwayat": "No history yet",
  "Ya, RESET": "Yes, RESET", "Target khatam": "Khatam target", "Progres khatam": "Khatam progress",
  "Target lewat": "Target passed", Segera: "Coming soon", Daftar: "List",
  "Tidak ada panduan dengan kata itu.": "No guide matches that word.",
  "Cari panduan": "Search guides", "Cari panduan...": "Search guides...",
  "Kembali ke daftar Panduan Shalat": "Back to Prayer Guide list",
  "Hamzah washal": "Hamzat wasl", "Lam syamsiah": "Lam shamsiyyah",
  "Huruf tidak dibaca": "Silent letter", "Mad asli": "Madd asli",
  "Tanda maddah": "Maddah mark", "Tanda ruku": "Ruku mark",
  "Alif lam qamariyah": "Alif lam qamariyyah",
  "Alqurany adalah aplikasi Al-Qur'an digital yang dirancang untuk menemani aktivitas ibadah sehari-hari. Menyediakan mushaf Al-Qur'an, terjemahan, tajwid berwarna, audio murottal, jadwal salat, arah kiblat, tasbih digital, serta panduan ibadah dalam satu aplikasi.":
    "Alqurany is a digital Qur'an app made to accompany daily worship. It provides the mushaf, translation, coloured tajweed, recitation audio, prayer times, qibla direction, a digital tasbih, and worship guides in one app.",
  "Teks Arab, transliterasi latin, dan terjemahan bersumber dari EQuran.id dan Kementerian Agama RI.":
    "Arabic text, Latin transliteration, and the Indonesian translation come from EQuran.id and the Indonesian Ministry of Religious Affairs. The English translation is Saheeh International, issued by Noor International Center, from QuranEnc.com (english_saheeh), version 1.1.2.",
  "Font Mushaf Standar Indonesia dari LPMQ Kementerian Agama RI.":
    "Indonesian Standard Mushaf font from LPMQ, Indonesian Ministry of Religious Affairs.",
  "Anotasi cpfair/quran-tajweed, warna tanda berhenti mengikuti pedoman tajwid LPMQ.":
    "Annotations from cpfair/quran-tajweed, stop-mark colours follow the LPMQ tajweed guide.",
  "Audio bacaan Al-Qur'an dari EQuran.id.": "Qur'an recitation audio from EQuran.id.",
  "Perhitungan jadwal salat menggunakan metode Kementerian Agama RI melalui Aladhan.":
    "Prayer times use the Indonesian Ministry of Religious Affairs method through Aladhan.",
  "Struktur pembagian juz dan halaman mushaf berdasarkan Tanzil.":
    "Juz and mushaf page structure from Tanzil.",
  "Data negara, provinsi, dan kota dari Countries States Cities Database.":
    "Country, province, and city data from the Countries States Cities Database.",
  "Materi panduan ibadah berdasarkan referensi Kementerian Agama RI dan MUI.":
    "Worship guide material based on references from the Indonesian Ministry of Religious Affairs and MUI.",
  "Tautan menuju situs resmi lembaga sosial dan kemanusiaan.":
    "Links go to the official sites of social and humanitarian institutions.",
  "Aladhan tidak mengirim jadwal. Cek wilayah dan koneksimu.":
    "Aladhan did not send a schedule. Check your region and your connection.",
  "Aladhan tidak mengirim jadwal bulanan.": "Aladhan did not send the monthly schedule.",
  "Jadwal salat gagal dimuat.": "Prayer times failed to load.",
  "Jadwal bulanan gagal dimuat.": "Monthly schedule failed to load.",
  "Isi nama wilayah dulu.": "Enter a region name first.",
  "Pilih wilayah dulu.": "Choose your region first.",
  "Unduh aplikasi": "Download app",
  "Lokasi saya": "My location", "Meminta izin lokasi...": "Requesting location permission...",
  "Mencari lokasi...": "Finding location...",
  "Izin lokasi ditolak. Ketuk ikon pin untuk pilih wilayah.": "Location permission denied. Tap the pin icon to choose your region.",
  "Lokasi tidak terbaca. Coba lagi, atau ketuk ikon pin untuk pilih wilayah.": "Location could not be read. Try again, or tap the pin icon to choose your region.",
  "Data negara gagal dimuat. Isi wilayah manual di bawah ini.":
    "Country data failed to load. Enter your region manually below.",
  "Audio gagal diputar. Murotal streaming dari EQuran.id, jadi perlu internet.":
    "Audio failed to play. Recitation streams from EQuran.id, so it needs internet.",
  "Bagikan gagal dibuka di perangkat ini. Coba tombol Salin.":
    "Sharing could not open on this device. Try the Copy button.",
  "Teks tersalin": "Text copied", "Bookmark tersimpan": "Bookmark saved",
  "Tanda terakhir baca tersimpan": "Last-read mark saved",
  "Latar belakang: nyala": "Background: on", "Latar belakang: mati": "Background: off",
  Senin: "Monday", Selasa: "Tuesday", Rabu: "Wednesday", Kamis: "Thursday",
  Jumat: "Friday", Sabtu: "Saturday", Minggu: "Sunday",
  Januari: "January", Februari: "February", Maret: "March", April: "April",
  Mei: "May", Juni: "June", Juli: "July", Agustus: "August", September: "September",
  Oktober: "October", November: "November", Desember: "December",
  "Jumadil Awal": "Jumada al-Awwal", "Jumadil Akhir": "Jumada al-Akhirah",
  Syakban: "Sha'ban", Zulhijah: "Dhu al-Hijjah", Zulkaidah: "Dhu al-Qa'dah",
  "Kompas tidak terbaca. Sudut kiblat tetap tampil di atas.":
    "Compass could not be read. The qibla angle is still shown above.",
  "Membaca sensor...": "Reading sensor...",
  "Sudah menghadap kiblat": "Facing the qibla",
  "Kompas aktif.": "Compass active.",
  "sekarang": "now",
  "Tampilkan tombol ayat": "Show verse buttons",
  "Sembunyikan tombol ayat": "Hide verse buttons",
  "Ayat": "Verse", "Hal": "Page",
  "Bahasa": "Language",
  ", besok": ", tomorrow", besok: "tomorrow", "hari ini": "today",
  "lokasi saya": "my location",
  "Data bundel Al-Qur'an gagal dimuat.": "Bundled Qur'an data failed to load.",
  "Data bundel Al-Qur'an tidak lengkap.": "Bundled Qur'an data is incomplete.",
  "Data arti Inggris gagal dimuat.": "English translation data failed to load.",
  "Data arti Inggris tidak lengkap.": "English translation data is incomplete.",
  "Jadwal dari Aladhan kosong. Coba lagi nanti.": "The schedule from Aladhan is empty. Try again later.",
  "Alarm azan hanya tersedia di aplikasi Android Alqurany.": "The adhan alarm is only available in the Alqurany Android app.",
  "Murotal latar belakang hanya tersedia di aplikasi Android Alqurany.": "Background recitation is only available in the Alqurany Android app.",
  "Bagikan native hanya tersedia di aplikasi Android Alqurany.": "Native sharing is only available in the Alqurany Android app.",
  "Data pencarian gagal dimuat.": "Search data failed to load.",
  "Data halaman gagal dimuat.": "Page data failed to load.",
  "Data halaman tidak lengkap.": "Page data is incomplete.",
  "Database lokal gagal dibuka. Tutup aplikasi lalu buka lagi.": "The local database failed to open. Close the app and open it again.",
  "Batas juz tidak terbaca dari data": "Juz boundaries could not be read from the data",
  "Halaman gagal dimuat dari data lokal.": "Page failed to load from local data.",
  "Ayat gagal dimuat dari data lokal.": "Verses failed to load from local data.",
  "Lokasi HP mati. Nyalakan lokasi, atau ketuk ikon pin untuk pilih wilayah.": "Phone location is off. Turn location on, or tap the pin icon to choose your region.",
  "Tidak ada provider lokasi yang menyala. Nyalakan lokasi, atau ketuk ikon pin untuk pilih wilayah.": "No location provider is on. Turn location on, or tap the pin icon to choose your region.",
  "Lokasi tidak terbaca dalam 30 detik. Coba di luar ruangan, atau ketuk ikon pin untuk pilih wilayah.": "Location could not be read within 30 seconds. Try outdoors, or tap the pin icon to choose your region.",
};

const PATTERNS: [RegExp, (...groups: string[]) => string][] = [
  [/^(\d+) jam (\d+) menit lagi$/, (h, m) => `in ${h} h ${m} min`],
  [/^(\d+) jam lagi$/, (h) => `in ${h} h`],
  [/^(\d+) menit lagi$/, (m) => `in ${m} min`],
  [/^(.+), besok$/, (v) => `${translateUiText(v)}, tomorrow`],
  [/^, besok$/, () => ", tomorrow"],
  [/^Lokasi saya \((.+)\)$/, (v) => `My location (${v})`],
  [/^Koordinat (.+) belum terbaca\. Pilih$/, (v) => `Coordinates for ${v} could not be read yet. Choose`],
  [/^wilayah dulu di menu Salat\.$/, () => "your region in the Prayer menu first."],
  [/^, menampilkan (\d+) pertama$/, (v) => `, showing the first ${v}`],
  [/^Ukuran huruf Arab, (\d+)px$/, (v) => `Arabic font size, ${v}px`],
  [/^Ukuran terjemahan, (\d+)px$/, (v) => `Translation size, ${v}px`],
  [/^Pengaturan (.+)$/, (v) => `${translateUiText(v)} settings`],
  [/^Pilih daerah (.+)$/, (v) => `Choose region in ${v}`],
  [/^Pakai (.+)$/, (v) => `Use ${v}`],
  [/^(.+) ayat\.$/, (v) => `${v} verses.`],
  [/^(.+) ayat$/, (v) => `${v} verses`],
  [/^ayat (\d+)$/, (v) => `verse ${v}`],
  [/^(.+), ayat (\d+)$/, (name, v) => `${name}, verse ${v}`],
  [/^Halaman (\d+)$/, (v) => `Page ${v}`],
  [/^halaman (\d+)$/, (v) => `page ${v}`],
  [/^Hal (\d+)$/, (v) => `Page ${v}`],
  [/^Surah (\d+)$/, (v) => `Surah ${v}`],
  [/^Juz (\d+)$/, (v) => `Juz ${v}`],
  [/^Nomor ayat harus antara 1 dan (\d+)\.$/, (v) => `Verse number must be between 1 and ${v}.`],
  [/^Muat (\d+) lagi$/, (v) => `Load ${v} more`],
  [/^(\d[\d.]*) ayat cocok dengan "(.+)", menampilkan (\d+) pertama\.$/,
    (total, q, shown) => `${total} verses match "${q}", showing the first ${shown}.`],
  [/^(\d[\d.]*) ayat cocok dengan "(.+)"\.$/, (total, q) => `${total} verses match "${q}".`],
  [/^Tidak ada ayat yang cocok dengan "(.+)"\. Coba kata lain, misalnya potongan katanya saja\.$/,
    (q) => `No verse matches "${q}". Try another word, for example part of it.`],
  [/^Hapus bookmark (.+) ayat (\d+)$/, (name, v) => `Delete bookmark ${name} verse ${v}`],
  [/^Putar murotal ayat (\d+)$/, (v) => `Play recitation of verse ${v}`],
  [/^Jeda murotal ayat (\d+)$/, (v) => `Pause recitation of verse ${v}`],
  [/^Bersedekah lewat (.+)$/, (v) => `Give charity through ${v}`],
  [/^(.+), segera$/, (v) => `${v}, coming soon`],
  [/^Ketuk untuk menghitung, sekarang (\d+)$/, (v) => `Tap to count, now ${v}`],
  [/^Target (\d+) tercapai$/, (v) => `Target ${v} reached`],
  [/^Target (\d+), sisa (\d+)$/, (t, left) => `Target ${t}, ${left} left`],
  [/^· Hari ini (\d+)$/, (v) => `· Today ${v}`],
  [/^(\d+) hari lagi$/, (v) => `${v} days left`],
  [/^(\d+) ayat per hari$/, (v) => `${v} verses per day`],
  [/^Dari utara putar ke kiri (\d+)°$/, (v) => `From north, turn left ${v}°`],
  [/^Dari utara putar ke kanan (\d+)°$/, (v) => `From north, turn right ${v}°`],
  [/^Dari utara lurus ke kiblat$/, () => "From north, straight to the qibla"],
  [/^Putar ke Kiri (\d+)°$/, (v) => `Turn Left ${v}°`],
  [/^Putar ke Kanan (\d+)°$/, (v) => `Turn Right ${v}°`],
  [/^Sudah menghadap kiblat$/, () => "Facing the qibla"],
  [/^Kompas aktif\.$/, () => "Compass active."],
  [/^Arah kiblat (\d+) derajat dari utara, (.+)$/,
    (deg, dir) => `Qibla direction ${deg} degrees from north, ${translateUiText(dir)}`],
  [/^Aladhan menjawab (\d+) untuk jadwal bulanan\.$/, (v) => `Aladhan answered ${v} for the monthly schedule.`],
  [/^Arah kiblat (\d+) derajat dari utara, (.+)$/,
    (deg, dir) => `Qibla direction ${deg} degrees from north, ${translateUiText(dir)}`],
  [/^Aladhan menjawab (\d+) untuk lokasimu\.$/, (v) => `Aladhan answered ${v} for your location.`],
  [/^Arah kiblat (\d+) derajat dari utara, (.+)$/,
    (deg, dir) => `Qibla direction ${deg} degrees from north, ${translateUiText(dir)}`],
  [/^Aladhan menjawab (\d+)\. Cek ejaan kota "(.+)"\.$/, (code, city) => `Aladhan answered ${code}. Check the spelling of "${city}".`],
];

const WORDS: [RegExp, string][] = [
  [/\bSenin\b/g, "Monday"], [/\bSelasa\b/g, "Tuesday"], [/\bRabu\b/g, "Wednesday"],
  [/\bKamis\b/g, "Thursday"], [/\bJumat\b/g, "Friday"], [/\bSabtu\b/g, "Saturday"],
  [/\bMinggu\b/g, "Sunday"], [/\bJanuari\b/g, "January"], [/\bFebruari\b/g, "February"],
  [/\bMaret\b/g, "March"], [/\bApril\b/g, "April"], [/\bMei\b/g, "May"],
  [/\bJuni\b/g, "June"], [/\bJuli\b/g, "July"], [/\bAgustus\b/g, "August"],
  [/\bOktober\b/g, "October"], [/\bDesember\b/g, "December"],
  [/\bJumadil Awal\b/g, "Jumada al-Awwal"], [/\bJumadil Akhir\b/g, "Jumada al-Akhirah"],
  [/\bSyakban\b/g, "Sha'ban"], [/\bZulhijah\b/g, "Dhu al-Hijjah"],
  [/\bZulkaidah\b/g, "Dhu al-Qa'dah"], [/\bSubuh\b/g, "Fajr"], [/\bTerbit\b/g, "Sunrise"],
  [/\bZuhur\b/g, "Dhuhr"], [/\bAsar\b/g, "Asr"], [/\bMagrib\b/g, "Maghrib"],
  [/\bIsya\b/g, "Isha"], [/\bBarat Laut\b/g, "Northwest"], [/\bBarat Daya\b/g, "Southwest"],
  [/\bTimur Laut\b/g, "Northeast"], [/\bTimur\b/g, "East"], [/\bBarat\b/g, "West"],
  [/\bUtara\b/g, "North"], [/\bSelatan\b/g, "South"], [/\bderajat\b/g, "degrees"],
  [/\bayat\b/g, "verse"], [/\bHalaman\b/g, "Page"], [/\bhalaman\b/g, "page"],
  [/\bbesok\b/g, "tomorrow"], [/\bMuharam\b/g, "Muharram"],
  [/\bRabiul Awal\b/g, "Rabi al-Awwal"], [/\bRabiul Akhir\b/g, "Rabi al-Thani"],
  [/\bJumadil Awal\b/g, "Jumada al-Awwal"], [/\bJumadil Akhir\b/g, "Jumada al-Akhirah"],
  [/\bSyawal\b/g, "Shawwal"], [/\bZulkaidah\b/g, "Dhu al-Qa'dah"],
  [/\bZulhijah\b/g, "Dhu al-Hijjah"],
];

export function translateUiText(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return text;
  const lead = text.slice(0, text.length - text.trimStart().length);
  const tail = text.slice(text.trimEnd().length);
  let out = TEXT[trimmed];
  if (!out) {
    for (const [pattern, make] of PATTERNS) {
      const match = pattern.exec(trimmed);
      if (match) {
        out = make(...match.slice(1));
        break;
      }
    }
  }
  if (!out) {
    out = trimmed;
    for (const [pattern, replacement] of WORDS) out = out.replace(pattern, replacement);
  }
  return `${lead}${out}${tail}`;
}

const SKIP_SELECTOR =
  "[data-no-i18n], .verse-translation, .search-result-arti, .verse-arabic, " +
  ".search-result-arabic, .latin-text, .panduan-page, .bookmark-snippet, " +
  ".list-arabic, script, style";

const originalText = new WeakMap<Text, string>();
const originalAttr = new WeakMap<Element, Map<string, string>>();

function skipped(node: Node): boolean {
  const el = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
  return !!el?.closest(SKIP_SELECTOR);
}

function applyNode(root: Node, language: Language): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode() as Text | null;
  while (node) {
    if (!skipped(node)) {
      if (!originalText.has(node)) originalText.set(node, node.nodeValue ?? "");
      const original = originalText.get(node) ?? "";
      const next = language === "en" ? translateUiText(original) : original;
      if (node.nodeValue !== next) node.nodeValue = next;
    }
    node = walker.nextNode() as Text | null;
  }
  const elements =
    root.nodeType === Node.ELEMENT_NODE
      ? [root as Element, ...(root as Element).querySelectorAll("[aria-label], [placeholder], [title]")]
      : [];
  for (const el of elements) {
    if (skipped(el)) continue;
    for (const attr of ["aria-label", "placeholder", "title"]) {
      const value = el.getAttribute(attr);
      if (value === null) continue;
      let saved = originalAttr.get(el);
      if (!saved) {
        saved = new Map();
        originalAttr.set(el, saved);
      }
      if (!saved.has(attr)) saved.set(attr, value);
      const original = saved.get(attr) ?? value;
      const next = language === "en" ? translateUiText(original) : original;
      if (value !== next) el.setAttribute(attr, next);
    }
  }
}

// Terapkan bahasa ke tampilan dan jaga tulisan baru yang muncul
// sesudahnya. Berhenti lewat fungsi yang dikembalikan.
export function applyLanguage(language: Language): () => void {
  document.documentElement.lang = language === "en" ? "en" : "id";
  applyNode(document.body, language);
  let applying = false;
  const observer = new MutationObserver((mutations) => {
    if (applying) return;
    applying = true;
    try {
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          const node = mutation.target as Text;
          if (!skipped(node)) {
            // React menulis teks baru: itu teks aslinya.
            originalText.set(node, node.nodeValue ?? "");
            const next =
              language === "en"
                ? translateUiText(node.nodeValue ?? "")
                : node.nodeValue;
            if (node.nodeValue !== next) node.nodeValue = next;
          }
        }
        mutation.addedNodes.forEach((added) => applyNode(added, language));
      }
    } finally {
      applying = false;
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  return () => observer.disconnect();
}

// Penjelasan tajwid Inggris singkat, kunci sama dengan hukumnya.
export const TAJWEED_EN: Record<string, { name: string; explanation: string }> = {
  hamzat_wasl: { name: "Hamzat wasl", explanation: "Read this hamzah only when starting from this word. When joining from the word before, skip it." },
  lam_shamsiyyah: { name: "Lam shamsiyyah", explanation: "The lam is not read. The sound goes straight into the next letter, which has shaddah." },
  silent: { name: "Silent letter", explanation: "This letter is written in the mushaf but not sounded. Skip it when reading." },
  madd_2: { name: "Madd asli", explanation: "Lengthen the vowel for 2 counts, no more." },
  madd_munfasil: { name: "Madd jaiz munfasil", explanation: "A long vowel at the end of a word meets hamzah at the start of the next word. Lengthen 2, 4, or 5 counts, choose one and stay consistent." },
  madd_muttasil: { name: "Madd wajib muttasil", explanation: "A long vowel meets hamzah in the same word. Lengthen 4 or 5 counts." },
  madd_6: { name: "Madd lazim", explanation: "Lengthen the vowel for 6 counts. This is the longest madd." },
  madd_246: { name: "Madd aridh lissukun", explanation: "When stopping on this word, lengthen the vowel before the last letter 2, 4, or 6 counts. When continuing, 2 counts as usual." },
  qalqalah: { name: "Qalqalah", explanation: "The letters qaf, ta, ba, jim, dal when still are echoed lightly. Do not hold them and do not add a vowel." },
  ikhfa: { name: "Ikhfa", explanation: "Nun still or tanwin meets one of its letters. The n sound is hidden with a nasal sound for 2 counts." },
  ikhfa_shafawi: { name: "Ikhfa shafawi", explanation: "Mim still meets ba. Close the lips lightly with a nasal sound for 2 counts, the mim is hidden." },
  idghaam_ghunnah: { name: "Idgham bighunnah", explanation: "Nun or mim with shaddah is sounded through the nose for 2 counts." },
  idghaam_no_ghunnah: { name: "Idgham bilaghunnah", explanation: "Nun still or tanwin meets lam or ra. The n merges fully into the next letter, with no nasal sound." },
  idghaam_shafawi: { name: "Idgham mimi", explanation: "Mim still meets mim. Both become one mim with a nasal sound for 2 counts." },
  idghaam_mutajanisayn: { name: "Idgham mutajanisain", explanation: "Two letters from the same place of articulation meet, the first still. The first merges into the second." },
  idghaam_mutaqaribayn: { name: "Idgham mutaqaribain", explanation: "Two letters from nearby places of articulation meet, the first still. The first merges into the second." },
  iqlab: { name: "Iqlab", explanation: "Nun still or tanwin meets ba. The n changes to a hidden mim with a nasal sound for 2 counts." },
  ghunnah: { name: "Ghunnah", explanation: "Nun or mim with shaddah is sounded through the nose for two harakat." },
  waqf_lazim: { name: "Waqf lazim", explanation: "This small mim mark means you must stop here. Continuing can change the meaning." },
  waqf_aula: { name: "Al-waqfu aula", explanation: "This mark means stopping here is better than continuing." },
  waqf_muanaqah: { name: "Waqf muanaqah", explanation: "These three dots come in pairs. Stop at only one of them, not both." },
  waqf_jaiz: { name: "Waqf jaiz", explanation: "This small jim mark means you may stop or continue. Both are equally good." },
  waqf_washlu_aula: { name: "Al-washlu aula", explanation: "This mark means continuing is better than stopping here." },
  waqf_la_waqfa: { name: "La waqfa fih", explanation: "This mark means do not stop here. If forced to stop, repeat from the word before." },
  izhar_halqi: { name: "Izhar halqi", explanation: "Nun still or tanwin meets a throat letter. The n is read clearly as usual, with no nasal sound." },
  maddah_mark: { name: "Maddah mark", explanation: "This wave mark means the vowel is lengthened more than 2 counts. The exact length follows the madd rule in that word." },
  izhar_syafawi: { name: "Izhar shafawi", explanation: "Mim still meets a letter other than mim and ba. The mim is read clearly, with no nasal sound." },
  idghaam_mutamatsilayn: { name: "Idgham mutamatsilain", explanation: "Two identical letters meet, the first still. The first merges into the second." },
  lam_qamariyyah: { name: "Alif lam qamariyyah", explanation: "Alif lam meets a qamariyyah letter, so the lam is read clearly." },
  madd_badal: { name: "Madd badal", explanation: "Hamzah meets a madd letter in one word. The long sound is 2 counts." },
  madd_iwadh: { name: "Madd iwadh", explanation: "When stopping on a word with tanwin fathah, the tanwin is replaced by a long a of 2 counts." },
  madd_lin: { name: "Madd lin", explanation: "Waw or ya still after fathah, then stopping on the next letter. Lengthen 2, 4, or 6 counts." },
  madd_shilah_qashirah: { name: "Madd shilah qashirah", explanation: "The pronoun ha with dammah or kasrah between two vowelled letters is lengthened 2 counts." },
  madd_shilah_thawilah: { name: "Madd shilah thawilah", explanation: "The pronoun ha meets hamzah in the next word. Lengthen it 4 or 5 counts." },
  madd_tamkin: { name: "Madd tamkin", explanation: "Ya madd meets ya with shaddah. Confirm and lengthen the first ya for 2 counts, do not drop it." },
  ra_tafkhim: { name: "Ra tafkhim", explanation: "This ra is read heavy. Ra with fathah or dammah, and still ra after fathah or dammah, is read heavy." },
  ra_tarqiq: { name: "Ra tarqiq", explanation: "This ra is read light. Ra with kasrah, and still ra after an original kasrah, is read light." },
  lam_jalalah_tafkhim: { name: "Lam jalalah tafkhim", explanation: "The lam in the word Allah is read heavy because the letter before has fathah or dammah." },
  lam_jalalah_tarqiq: { name: "Lam jalalah tarqiq", explanation: "The lam in the word Allah is read light because the letter before has kasrah." },
  ruku_mark: { name: "Ruku mark", explanation: "This small ain at the end of a verse marks the end of one reading section. It is only a section marker, not a tajweed rule." },
};
