# Quran Foundation API untuk Qurany tahap 2

Catatan ini hasil cek dokumentasi resmi pada 14 Desember 2026. Sumbernya halaman api-docs.quran.foundation, api-docs.quran.com, dan OpenAPI Content v4 resmi di https://api-docs.quran.foundation/openAPI/content/v4.json . Kalau dokumentasi tidak menyebut sesuatu, catatan ini menulis belum terverifikasi. ID resource contoh dari dokumentasi, misalnya translations:19 atau chapter_recitations:159, adalah contoh, bukan ID yang harus dipakai Qurany.

## 1. Autentikasi client_credentials

Token diambil dari backend, bukan dari APK. Alasannya sederhana: permintaan token butuh client_secret, dan dokumentasi melarang menaruh secret itu di browser atau aplikasi mobile. Untuk Qurany, proxy Cloudflare Workers yang memegang secret dan meminta token, lalu APK menerima data dari proxy itu. Sumber: https://api-docs.quran.com/docs/quickstart/manual-authentication/

Endpoint token:

- Prelive: `POST https://prelive-oauth2.quran.foundation/oauth2/token`
- Produksi: `POST https://oauth2.quran.foundation/oauth2/token`

Base URL Content API pasangannya:

- Prelive: `https://apis-prelive.quran.foundation/content/api/v4`
- Produksi: `https://apis.quran.foundation/content/api/v4`

Sumber: https://api-docs.quran.com/docs/quickstart/manual-authentication/ dan https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

Bentuk permintaannya HTTP Basic dengan `client_id:client_secret`, header `Content-Type: application/x-www-form-urlencoded`, body `grant_type=client_credentials&scope=<scope>`. Scope lebih dari satu ditulis dipisah spasi. Contoh respons berisi `access_token`, `token_type: bearer`, `expires_in: 3600`, dan `scope`. Jadi masa berlaku token pada contoh resmi 3600 detik, alias 1 jam. Flow ini tidak memberi refresh_token, jadi backend meminta token baru saat token lama mendekati habis. Sumber: https://api-docs.quran.com/docs/quickstart/manual-authentication/

Scope yang relevan, nama persisnya:

- Content Sync dan snapshot: `content.sync.read`. OpenAPI resmi mencatat endpoint sync dan snapshot menerima `content.sync.read` sebagai scope granular, atau scope lama `content` dan `content.read`. Sumber: https://api-docs.quran.foundation/openAPI/content/v4.json dan https://api-docs.quran.com/docs/user_related_apis_versioned/scopes/
- Daftar translations: `content.translations.read`, untuk katalog terjemahan, info terjemahan, teks terjemahan ayat, dan footnote. Sumber: https://api-docs.quran.com/docs/user_related_apis_versioned/scopes/
- Daftar tafsirs: `content.tafsirs.read`. Sumber: https://api-docs.quran.com/docs/user_related_apis_versioned/scopes/
- Daftar recitations dan chapter_reciters: `content.audio.read`, untuk reciter, recitation, file audio, timing, dan lookup. Sumber: https://api-docs.quran.com/docs/user_related_apis_versioned/scopes/
- Chapters, struktur, halaman, ayat, dan script: `content.quran.read`. Sumber: https://api-docs.quran.com/docs/user_related_apis_versioned/scopes/

Kredensial lama yang memegang `content` tetap meminta `scope=content`. Aplikasi Backend/server baru dengan grant Client Credentials menerima delapan scope granular pengganti `content`, yaitu `content.quran.read`, `content.translations.read`, `content.tafsirs.read`, `content.audio.read`, `content.hadith.read`, `content.metadata.read`, `content.sync.read`, dan `content.answers.read`. Meminta `content` dengan kredensial baru seperti itu menghasilkan `invalid_scope`. Aplikasi frontend atau mobile baru tidak menerima scope Content sama sekali. Sumber: https://api-docs.quran.com/docs/quickstart/manual-authentication/

Untuk Qurany tahap 2, scope yang masuk akal diminta backend adalah `content.sync.read content.translations.read content.tafsirs.read content.audio.read content.quran.read`, disesuaikan dengan izin yang benar-benar diberikan ke aplikasi di Developer Console. Jangan meminta scope yang tidak dipakai, karena Developer Terms mewajibkan scope minimum. Sumber: https://api-docs.quran.com/legal/developer-terms/

Setiap permintaan Content API membawa dua header sekaligus:

```http
x-auth-token: <access_token>
x-client-id: <client_id>
```

Ini bukan header `Authorization: Bearer`. Sumber: https://api-docs.quran.com/docs/user_related_apis_versioned/scopes/ dan https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

Token prelive tidak bekerja di produksi, dan sebaliknya. Sumber: https://api-docs.quran.com/docs/quickstart/manual-authentication/

## 2. Content Sync

Endpoint sync persisnya:

```http
GET https://apis.quran.foundation/content/api/v4/resources/sync
GET https://apis-prelive.quran.foundation/content/api/v4/resources/sync
```

Parameter query:

- `resources`: filter resource yang dilacak. Wajib kecuali saat mengikuti `cursor` dari `next_page_url`.
- `bootstrap`: isi `true` pada sync pertama.
- `sync_token`: token dari halaman terakhir sync sebelumnya, untuk sync berikutnya.
- `cursor`: kursor opaque dari `next_page_url`. Jangan membuat kursor sendiri.
- `per_page`: jumlah perubahan atau resource bootstrap per halaman, default 50, maksimum 100.

Sumber: https://api-docs.quran.foundation/openAPI/content/v4.json

Format filter `resources` adalah `group:*` untuk semua resource publik dalam satu grup, atau `group:id,id` untuk ID tertentu. Antar grup dipisah titik koma. Contoh resmi: `chapter_recitations:159;mushafs:1;translations:19,20;word_by_word_transliterations:60`. Di query string mentah, titik koma harus di-encode menjadi `%3B`, karena titik koma tanpa encode dibaca sebagai pemisah parameter dan hanya grup pertama yang tersync. Library HTTP yang meng-encode query parameter akan mengurus ini sendiri. Sumber: https://api-docs.quran.foundation/docs/sdk/javascript/resources/ dan https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

Grup yang diterima sync: `quran_core`, `mushafs`, `translations`, `word_by_word_translations`, `word_by_word_transliterations`, `tafsirs`, `recitations`, `chapter_recitations`, dan `articles`. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

Contoh filter untuk kebutuhan Qurany, dengan ID yang masih harus dicari dari daftar resource pada bagian 4:

```text
quran_core:1;mushafs:4;translations:<id-terjemahan>;tafsirs:<id-tafsir>;chapter_recitations:<id-audio-recitation>
```

`quran_core:1` adalah singleton, ID-nya selalu 1. `mushafs:4` adalah Uthmani Hafs, dibahas di bagian 3. ID translations, tafsirs, dan chapter_recitations jangan ditebak dari contoh dokumentasi.

Alur sync pertama:

1. Panggil `GET /resources/sync?bootstrap=true&resources=<filter>&per_page=100`.
2. Respons berisi objek `sync` dengan `sync_until_sequence`, `has_more`, `next_page_url`, `next_sync_token`, dan `mutations`.
3. Kalau `has_more` bernilai `true`, ikuti `next_page_url` apa adanya sampai `has_more` menjadi `false`. `next_page_url` berbentuk path relatif `/api/v4/...`, jadi tambahkan prefix `https://apis.quran.foundation/content` untuk produksi atau `https://apis-prelive.quran.foundation/content` untuk prelive.
4. Bootstrap mengembalikan mutasi `RESOURCE_CREATE`, masing-masing dengan `snapshot_url`. Ambil snapshot itu dan ganti isi lokal resource tersebut.
5. Simpan `next_sync_token` hanya dari halaman terakhir, setelah semua snapshot dan mutasi diterapkan. Pada halaman tengah, `next_sync_token` bernilai `null` pada contoh resmi.

Sumber: https://api-docs.quran.foundation/openAPI/content/v4.json dan https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

Sync berikutnya memakai token yang disimpan dan filter `resources` yang sama persis secara kanonis:

```http
GET /resources/sync?sync_token=<token>&resources=<filter-yang-sama>
```

Token terikat ke filter kanonisnya. Filter yang sama dengan urutan grup atau ID berbeda dinormalisasi server, duplikat dibuang dan ID diurutkan, tetapi token satu filter tidak boleh dipakai untuk filter lain. Simpan satu token per filter. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/client-flow/

Bentuk tiap mutasi di `sync.mutations`:

- `sequence`: nomor urut perubahan di server, naik terus. Terapkan mutasi mengikuti urutan ini.
- `type`: jenis perubahan, daftarnya di bawah.
- `resource_group` dan `resource_id`: resource pemilik perubahan.
- `resource_content_id`: ID resource content di baliknya, bisa `null`, misalnya untuk `quran_core:1` dan articles.
- `record_type` dan `record_key`: jenis baris dan kunci baris di dalam resource, terisi pada perubahan level baris, `null` pada perubahan level resource.
- `source_record_id`: ID record sumber bila ada, bisa `null`. Jangan jadikan ini kunci utama, karena pada `ROW_DELETE` field ini tidak bisa diandalkan.
- `changed_at`: waktu perubahan dicatat server.
- `data`: isi baris lengkap untuk `ROW_CREATE` dan `ROW_UPDATE`, `null` untuk penghapusan dan perubahan level resource. Pada `ROW_UPDATE`, ganti baris lokal dengan `data`, jangan menggabungkan field.
- `snapshot_url`: terisi hanya pada `RESOURCE_CREATE` dan `RESOURCE_INVALIDATE`, berbentuk path relatif `/api/v4/resources/snapshots/<group>/<id>`.
- `unavailable_reason`: terisi pada `RESOURCE_DELETE` saat resource publik menjadi tidak tersedia.

Sumber: https://api-docs.quran.com/docs/content_apis_versioned/4.0.0/resources-sync/ dan https://api-docs.quran.foundation/openAPI/content/v4.json

Jenis mutasi dan tindakan klien:

- `RESOURCE_CREATE`: ambil `snapshot_url`, ganti semua baris lokal resource itu.
- `RESOURCE_INVALIDATE`: sama, ambil `snapshot_url` dan ganti semua baris lokal. Ini tanda resource butuh refresh penuh.
- `RESOURCE_DELETE`: hapus atau sembunyikan resource lokal, karena resource tidak lagi publik.
- `RESOURCE_UPDATE`: baris lama tetap dipakai, ini hanya penanda kesegaran level resource, tanpa `snapshot_url`.
- `ROW_CREATE`: upsert satu baris dari `data`.
- `ROW_UPDATE`: ganti satu baris dengan `data` lengkap.
- `ROW_DELETE`: hapus satu baris.

Kunci baris lokal yang stabil adalah gabungan `resource_group`, `resource_id`, `record_type`, dan `record_key`. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/client-flow/ dan https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

`sync_until_sequence` adalah batas atas sequence untuk satu putaran sync. Perubahan yang masuk saat klien masih paging tidak ikut putaran itu, melainkan datang pada sync berikutnya. `sync_sequence` pada respons snapshot adalah sequence server saat snapshot diambil, dan nilainya bisa lebih besar dari `sync_until_sequence` putaran yang sedang jalan. Keduanya bukan checkpoint. Checkpoint satu-satunya adalah `next_sync_token` halaman terakhir. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

Kode error pemulihan yang disebut dokumentasi: `resync_required` berarti buang token dan bootstrap ulang filter itu, `token_filter_mismatch` berarti token milik filter lain, `cursor_filter_mismatch` dan `cursor_per_page_mismatch` berarti lanjutkan dengan `next_page_url` asli tanpa mengubahnya, dan `snapshot_not_found` berarti resource tidak publik atau sudah tidak ada. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/

## 3. Snapshot

Endpoint snapshot persisnya:

```http
GET https://apis.quran.foundation/content/api/v4/resources/snapshots/{resource_group}/{id}
GET https://apis-prelive.quran.foundation/content/api/v4/resources/snapshots/{resource_group}/{id}
```

Contoh: `/resources/snapshots/quran_core/1`, `/resources/snapshots/mushafs/4`, `/resources/snapshots/translations/<id>`, `/resources/snapshots/chapter_recitations/<id>`. Nilai `resource_group` yang diterima sama dengan daftar grup sync di bagian 2, dan `id` bilangan bulat minimal 1. Sumber: https://api-docs.quran.foundation/docs/content_apis_versioned/4.0.0/resources-snapshot/

Respons snapshot berisi `resource_group`, `resource_id`, `resource_content_id`, `schema_version`, `sync_sequence`, dan `records`. Isi `records` adalah daftar baris lengkap resource itu saat snapshot diambil. Aturan kliennya: hapus baris lokal lama untuk resource itu, lalu masukkan `records` sebagai salinan baru. Snapshot tidak terikat sequence mutasi yang memintanya, isinya selalu keadaan terbaru saat diambil. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/

Snapshot membawa header `ETag` lemah dan `Cache-Control: no-store`. Simpan ETag, kirim lagi sebagai `If-None-Match` pada pengambilan berikutnya. Kalau tidak berubah, server menjawab `304 Not Modified` tanpa body. ETag ini token versi opaque, bukan checksum isi. Sumber: https://api-docs.quran.foundation/docs/content_apis_versioned/4.0.0/resources-snapshot/

Resource yang tidak publik menjawab `snapshot_not_found` dengan status 404. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

### quran_core:1

Snapshot `quran_core:1` berisi 114 record `chapter`, 6.236 record `verse`, 83.665 record `word`, 30 record `juz`, 60 record `hizb`, dan 240 record `rub_el_hizb`. `resource_content_id`-nya `null`. Kunci baris lokalnya `(record_type, id)` di dalam `quran_core:1`. Urutan record mengikuti nomor surah, indeks ayat, posisi kata, lalu nomor batas untuk tiap jenis batas. Sumber: https://api-docs.quran.foundation/docs/content_apis_versioned/4.0.0/resources-snapshot/ dan https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

Field penting per record, sejauh disebut dokumentasi dan contoh OpenAPI resmi:

- `chapter`: `id`, `chapter_number`, `name_simple` untuk nama latin, misalnya Al-Fatihah, `name_arabic` untuk nama Arab, `verses_count` untuk jumlah ayat, `bismillah_pre` untuk tanda surah diawali bismillah, dan `updated_at`. Contoh resmi adalah baris ringkas, dan dokumentasi menyebut baris asli membawa metadata tambahan. Arti nama surah, misalnya `translated_name`, belum terverifikasi ada di record `chapter` snapshot ini. Endpoint chapters biasa memang punya `translated_name`, `name_complex`, `revelation_place`, `revelation_order`, dan `pages`, tetapi itu endpoint lain, bukan snapshot quran_core. Sumber: https://api-docs.quran.foundation/openAPI/content/v4.json , https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/ , dan https://api-docs.quran.foundation/docs/content_apis_versioned/4.0.0/get-chapter/
- `verse`: `id`, `chapter_id`, `verse_number`, `verse_index`, `verse_key`, `text_uthmani` untuk teks Utsmani satu ayat, nomor-nomor navigasi, `sajdah_type`, `sajdah_number`, dan `updated_at`. Nama persis field nomor navigasi pada record verse snapshot belum dirinci dokumentasi yang dicek, jadi jangan mengarang nama field juz atau hizb pada record ini sebelum melihat snapshot asli. Nomor halaman mushaf tidak ada di quran_core, itu milik `mushafs:<id>`. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/ dan https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/
- `word`: `id`, `verse_id`, `chapter_id`, `position`, `verse_key`, `location`, `char_type_id`, `char_type_name`, `text_indopak_nastaleeq`, `text_indopak`, `text_uthmani_tajweed` untuk teks tajwid per kata, `text_imlaei`, dan `updated_at`. `text_indopak` sudah deprecated dan dipertahankan untuk kompatibilitas. Teks Utsmani per kata tidak ada di daftar field word quran_core ini, teks itu diambil dari `mushafs:4` seperti di bawah. Sumber: https://api-docs.quran.com/docs/content_apis_versioned/4.0.0/resources-sync/ dan https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/
- `juz`, `hizb`, `rub_el_hizb`: nomor batasnya, misalnya `juz_number` pada record juz, plus `first_verse_id`, `last_verse_id`, `verses_count`, dan `verse_mapping`. `verse_mapping` memetakan nomor surah ke rentang ayat, contohnya `{"1": "1-7"}`. Dari field ini batas juz bisa diturunkan tanpa menebak. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/ dan https://api-docs.quran.foundation/openAPI/content/v4.json

### mushafs:4

`mushafs:4` adalah Uthmani Hafs. Baris `mushaf_word` di dalamnya membawa teks Utsmani tiap kata di field `text`, nilai yang sama dengan `text_uthmani` level kata pada Content API biasa, dan terhubung ke record `word` quran_core lewat `word_id`. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

Snapshot mushaf berisi satu record `mushaf`, satu record `mushaf_page` per halaman, dan baris `mushaf_word` yang menempatkan tiap kata pada halaman dan baris. Nama record halamannya `mushaf_page`, bukan `page`. File font dan gambar mushaf tidak ikut snapshot. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/

Field dari contoh resmi snapshot `mushafs:2` (QCF V1), yang polanya dipakai record mushaf:

- `mushaf`: `id`, `resource_content_id`, `name`, `description`, `pages_count`, `lines_per_page`, `default_font_name`, `mapping_mode`, dan `qirat` berisi `id` dan `name`.
- `mushaf_page`: `id`, `mushaf_id`, `page_number`, `first_verse_id`, `last_verse_id`, `first_word_id`, `last_word_id`, `verses_count`, `verse_mapping`, dan `updated_at`. `first_word_id` dan `last_word_id` adalah word_id baris pertama dan terakhir halaman dalam urutan baca, bukan rentang ID.
- `mushaf_word`: `id`, `mushaf_id`, `word_id`, `verse_id`, `text`, `char_type_id`, `char_type_name`, `page_number`, `line_number`, `position_in_verse`, `position_in_line`, `position_in_page`, `css_class`, dan `css_style`. `char_type_name` bernilai `word` untuk kata dan `end` untuk penanda akhir ayat.

Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/ dan https://api-docs.quran.foundation/openAPI/content/v4.json

Nilai `pages_count`, `lines_per_page`, dan `default_font_name` khusus `mushafs:4` belum terverifikasi, karena contoh resmi yang dibuka adalah `mushafs:2`. Baca nilai itu dari record `mushaf` saat snapshot `mushafs:4` pertama diambil, jangan di-hardcode dari contoh QCF V1.

Aturan susun halaman dari dokumentasi: urutkan baris halaman berdasarkan `page_number`, lalu `line_number`, lalu `position_in_page`, karena `id` dan `word_id` tidak berurutan baca. Baris mushaf hanya berisi kata dan penanda akhir ayat. Judul surah dan bismillah tidak punya baris, tempatnya slot baris kosong sebelum baris pertama surah, dan bismillah hanya bila `bismillah_pre` surah itu `true` di quran_core. Tanda sajdah dan rub el hizb juga tidak punya baris sendiri di mushaf, datanya dari quran_core. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/

Satu hal yang perlu dicek saat implementasi: skema mutasi sync mencantumkan `font_asset` sebagai salah satu nilai `record_type`, tetapi halaman snapshot mushaf menyatakan file font tidak termasuk. Isi record `font_asset` belum terverifikasi. Sumber: https://api-docs.quran.com/docs/content_apis_versioned/4.0.0/resources-sync/

## 4. Daftar resource

Endpoint daftar resource, semuanya `GET` dengan header `x-auth-token` dan `x-client-id`, dan menerima query `language` berupa kode ISO untuk nama terjemahan bila tersedia, default Inggris:

- Translations: `/resources/translations` di base URL Content API, contoh produksi `https://apis.quran.foundation/content/api/v4/resources/translations`
- Tafsirs: `/resources/tafsirs`
- Recitations ayat per ayat: `/resources/recitations`
- Chapter reciters: `/resources/chapter_reciters`

Sumber: https://api-docs.quran.foundation/openAPI/content/v4.json dan https://api-docs.quran.foundation/docs/content_apis_versioned/4.0.0/chapter-reciters/

Field daftar translations dan tafsirs sama polanya, dari skema `resource` dan contoh resmi OpenAPI: `id`, `name`, `author_name`, `slug`, `language_name`, dan `translated_name` berisi `name` dan `language_name`. Respons translations dibungkus kunci `translations`, respons tafsirs dibungkus kunci `tafsirs`. Sumber: https://api-docs.quran.foundation/openAPI/content/v4.json

Field daftar recitations ayat per ayat: `id`, `reciter_name`, `style`, dan `translated_name` berisi `name` dan `language_name`, dibungkus kunci `recitations`. ID ini untuk audio ayat per ayat dan tidak bisa ditukar dengan ID chapter reciter. Sumber: https://api-docs.quran.foundation/openAPI/content/v4.json

Field daftar chapter_reciters: `id`, `reciter_id`, `name`, `beta`, `style` berisi `name` dan `language_name`, `qirat` berisi `name` dan `language_name`, dan `translated_name` berisi `name` dan `language_name`, dibungkus kunci `reciters`. `id` di daftar ini adalah ID untuk endpoint chapter recitations, dan grup sync `chapter_recitations` dikunci oleh `Audio::Recitation.id`, jadi ID itulah yang dicoba sebagai `chapter_recitations:<id>` pada filter sync. Tetap cocokkan dengan bootstrap produksi saat implementasi, karena bootstrap hanya mengembalikan resource yang publik di lingkungan itu. `reciter_id` adalah ID orangnya, dan beberapa gaya dari orang yang sama bisa berbagi `reciter_id` yang sama. Sumber: https://api-docs.quran.foundation/docs/content_apis_versioned/4.0.0/chapter-reciters/ dan https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

Info satu resource bisa dicek lewat `/resources/translations/{translation_id}/info`, `/resources/tafsirs/{tafsir_id}/info`, dan `/resources/recitations/{recitation_id}/info`. Sumber: https://api-docs.quran.foundation/openAPI/content/v4.json

Cara mengenali terjemahan Bahasa Indonesia Kementerian Agama tanpa menebak ID:

1. Ambil daftar dari `/resources/translations` di produksi dengan token backend.
2. Saring entri yang `language_name`-nya menunjukkan Bahasa Indonesia. Contoh resmi memakai nilai huruf kecil seperti `english` dan `urdu`, jadi pencocokan sebaiknya tidak peka huruf besar kecil dan menerima varian yang mengandung kata indonesia. Nilai persis untuk Bahasa Indonesia belum terverifikasi dari dokumentasi, karena contoh resmi hanya menampilkan english dan urdu.
3. Dari hasil saringan itu, cari entri yang `author_name`, `name`, atau `slug`-nya menyebut Kementerian Agama, Kemenag, atau Ministry of Religious Affairs. Teks persisnya di daftar belum terverifikasi, jadi langkah ini harus dibaca manusia atau dicatat hasilnya sekali, bukan ditebak di kode.
4. Kalau kandidatnya lebih dari satu, cek `/resources/translations/{id}/info` untuk tiap kandidat sebelum memilih.
5. Simpan ID hasil temuan itu sebagai konfigurasi Qurany, lengkap dengan `name`, `author_name`, dan `slug` yang terlihat saat ditemukan, supaya pilihan ini bisa diaudit ulang. Jangan menulis ID dari ingatan atau dari contoh dokumentasi.

Apakah ada tafsir Bahasa Indonesia di daftar publik: belum terverifikasi. Dokumentasi resmi yang bisa dibuka tanpa kredensial hanya memberi contoh tafsir english dan arabic, dan daftar aslinya butuh token. Cek langsung ke `/resources/tafsirs` di produksi dengan token backend, lalu saring `language_name` Bahasa Indonesia dengan cara yang sama seperti terjemahan. Sumber contoh: https://api-docs.quran.foundation/openAPI/content/v4.json

## 5. Snapshot chapter_recitations

Snapshot `chapter_recitations:<id>` berisi record `chapter_audio_file` lebih dulu, lalu record `audio_segment` timing ayat dan kata yang terkait. Hanya file surah 1 sampai 114 yang masuk snapshot. Trek tambahan seperti doa atau pengantar, yang tidak punya surah atau bersurah 115, tidak termasuk. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/

Field `chapter_audio_file`: `record_type`, `id`, `audio_recitation_id`, `chapter_id`, dan `audio_url` untuk file audio satu surah. Ada juga `metadata_json` berisi tag audio file sebagai objek JSON, misalnya album, title, dan track, atau `null`. Pakai `metadata_json`, bukan field lama `metadata` yang untuk file lama bisa berupa string. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/ dan https://api-docs.quran.foundation/openAPI/content/v4.json

Field `audio_segment`: `record_type`, `id`, `audio_file_id`, `audio_recitation_id`, `chapter_id`, `verse_id`, `verse_key`, `verse_number`, `timestamp_from`, `timestamp_to`, `timestamp_median`, `duration`, `duration_ms`, `segments`, dan `updated_at`. Semua `timestamp_*` dan batas segment dalam milidetik dari awal file audio surah. `duration_ms` adalah panjang jendela ayat yang persis, yaitu `timestamp_to` dikurangi `timestamp_from`. `duration` nilai lama dalam detik bulat dan bisa kehilangan ketelitian di bawah satu detik, jadi pakai `duration_ms` untuk hitungan. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/

Isi `segments` adalah daftar `[word_index, start_ms, end_ms]`, dengan `word_index` posisi kata 1-based di dalam ayat. Urutannya urutan putar, jadi `word_index` yang sama bisa muncul lagi kalau qari mengulang frasa. Ini yang dipakai untuk highlight kata mengikuti audio. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/

Kunci baris audio adalah `(resource_group, resource_id, record_type, record_key)`, dengan `record_key` berupa `id` snapshot yang diubah menjadi string. ID hanya unik di dalam satu `record_type`, jadi `chapter_audio_file` dan `audio_segment` bisa punya `id` yang sama. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

## 6. Font Utsmani Hafs

Panduan font resmi membagi font menjadi dua jenis. Font Unicode memakai teks Arab Unicode biasa, contohnya QPC Hafs dan Uthmani. Font QCF memakai kode glyph khusus per halaman mushaf, contohnya QCF V1, V2, dan V4 Tajweed, dan butuh file font per halaman. Sumber: https://api-docs.quran.com/docs/tutorials/fonts/font-rendering/

Untuk teks Utsmani, tabel panduan font mencatat:

- Uthmani: field API `text_uthmani`, mushaf ID 4, jenis Unicode.
- QPC Hafs: field API `text_qpc_hafs`, mushaf ID 5, jenis Unicode, dirender dengan keluarga font `UthmanicHafs` dari file `UthmanicHafs1Ver18`.

Sumber: https://api-docs.quran.com/docs/tutorials/fonts/font-rendering/

File font Unicode Uthmanic Hafs diambil dari CDN resmi Quran Foundation:

```text
https://verses.quran.foundation/fonts/quran/hafs/uthmanic_hafs/UthmanicHafs1Ver18.woff2
https://verses.quran.foundation/fonts/quran/hafs/uthmanic_hafs/UthmanicHafs1Ver18.ttf
```

Nama keluarga font di CSS contoh resmi adalah `UthmanicHafs`. Untuk APK Android, file `.ttf` yang relevan. Panduan font menyebut file TTF dipakai di platform yang tidak bisa memuat WOFF atau WOFF2, contohnya aplikasi mobile native, walaupun kalimat itu ditulis untuk font nama surah. Sumber: https://api-docs.quran.com/docs/tutorials/fonts/font-rendering/

Boleh tidaknya dibundel di APK: boleh, dengan dua syarat. Pertama, akun Developer Console harus aktif. Kedua, Quran Foundation harus dikreditkan di tempat yang wajar dijangkau di aplikasi atau kreditnya, contoh kalimat dari panduan: Quran fonts provided by Quran Foundation. File font hanya boleh didistribusikan sebagai bagian terpadu aplikasi, tidak boleh ditawarkan terpisah lewat API sendiri, paket aset, atau unduhan mandiri. Panduan juga menyarankan strategi refresh atau pembaruan file bundel di rilis berikutnya, karena file font bisa menerima koreksi. Sumber: https://api-docs.quran.com/docs/tutorials/fonts/font-rendering/ dan https://api-docs.quran.com/legal/developer-terms/

Nama lisensi font ini tidak disebut di panduan font maupun Developer Terms yang dicek. Jadi lisensinya tidak jelas namanya, yang jelas adalah izin cache dan bundel bersyarat di atas. Jangan menulis nama lisensi tertentu di Qurany sebelum ada sumber resmi yang menyebutnya.

Font nama surah juga tersedia resmi di `https://verses.quran.foundation/fonts/quran/surah-names/v1/sura_names.ttf` beserta versi woff dan woff2, untuk judul surah. Sumber: https://api-docs.quran.com/docs/tutorials/fonts/font-rendering/

## 7. Aturan offline dan atribusi

Aturan ini dari Developer Terms, terakhir diperbarui 2026-11-20 pada halaman yang dicek. Sumber: https://api-docs.quran.com/legal/developer-terms/

- Salinan offline resource yang tersedia lewat Content Sync hanya boleh diperoleh dan dirawat lewat Content Sync. Membangun salinan offline dari respons API biasa dilarang.
- Sync berikutnya wajib dilakukan minimal setiap 7 hari selama koneksi ke Quran Foundation memungkinkan, dan semua perubahan yang tersedia diterapkan. Kewajiban ini berlaku untuk salinan di backend maupun di perangkat offline.
- Kalau koneksi putus lebih dari 7 hari, salinan hasil sync sebelumnya boleh tetap dipakai. Begitu koneksi kembali, sync dilakukan segera.
- Di luar pengecualian Content Sync, font, gambar mushaf, dan audio unduhan offline, konten Quran Foundation tidak boleh di-cache atau disimpan lebih dari 1 minggu.
- Pengecualian Content Sync tidak memberi izin mendistribusikan database siap pakai atau bundel build-time berisi konten Quran Foundation. Memasukkan konten atau data API mentah ke repo publik, paket, atau file unduhan adalah redistribusi dan dilarang. Website yang dibangun dari konten ini pun hanya boleh bila isinya diperoleh dan disegarkan lewat Content Sync minimal setiap 7 hari.
- Konten tidak boleh dijual, disublisensikan, atau didistribusikan ulang sebagai dataset, data feed, API, atau paket konten. Menampilkannya sebagai bagian pengalaman pengguna aplikasi diperbolehkan, termasuk aplikasi berbayar, langganan, iklan, atau donasi, selama syarat lain dipatuhi.
- Teks Al-Qur'an tidak boleh diubah sama sekali. Mengubah tampilan, misalnya kecepatan putar audio atau warna halaman untuk mode gelap, tidak dianggap mengubah teks selama teksnya sendiri utuh.
- Backend sendiri boleh mengambil konten lewat Content Sync dan menyegarkan salinan perangkat dari backend itu, asal salinan backend memenuhi syarat sync dan salinan perangkat disegarkan darinya minimal setiap 7 hari selama koneksi memungkinkan. Pola ini cocok untuk proxy Qurany.

Sumber semua poin di atas: https://api-docs.quran.com/legal/developer-terms/ dan https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

Audio unduhan offline punya aturan sendiri. Pengguna boleh mengunduh audio recitation untuk didengar offline dan menyimpannya di perangkat tanpa batas 1 minggu, dengan syarat unduhan diminta atau diaktifkan pengguna, file tinggal di penyimpanan privat aplikasi dan tidak ditawarkan untuk diekspor ke aplikasi lain, record recitation dijaga tetap mutakhir lewat Content Sync bila recitation itu tersedia di sana, file dihapus bila recitation atau file audionya dicabut dari Content Sync dan diganti bila URL audionya berubah, aplikasi mengkreditkan Quran Foundation dan qari, dan file dihapus saat pengguna menghapusnya, saat Quran Foundation meminta, atau saat akses developer berakhir. File rekaman di server developer sendiri tetap dibatasi 1 minggu dan tidak boleh di-host ulang. Sumber: https://api-docs.quran.com/legal/developer-terms/

Kredit yang wajib, sejauh disebut teks yang dicek:

- Font dan gambar mushaf yang di-cache atau dibundel: kredit Quran Foundation di tempat yang wajar dijangkau di aplikasi atau kreditnya, plus akun Developer Console aktif.
- Audio recitation, termasuk dari URL audio langsung Quran Foundation: kredit Quran Foundation dan qari.
- Video media sosial yang memakai konten ini: kredit Quran Foundation di video, caption, deskripsi, atau kredit.

Di luar tiga hal itu, Developer Terms yang dicek tidak menyebut kewajiban kredit umum untuk semua tampilan konten di aplikasi. Menulis kredit sumber data Quran Foundation di layar tentang Qurany tetap langkah aman dan sejalan dengan semangat syarat font dan audio, tetapi catatan ini tidak mengklaimnya sebagai kewajiban tertulis untuk semua konten. Sumber: https://api-docs.quran.com/legal/developer-terms/

## 8. Prelive lawan produksi

| Hal | Prelive | Produksi |
| --- | --- | --- |
| Auth base URL | `https://prelive-oauth2.quran.foundation` | `https://oauth2.quran.foundation` |
| Content API base URL | `https://apis-prelive.quran.foundation/content/api/v4` | `https://apis.quran.foundation/content/api/v4` |
| Dataset Al-Qur'an | Hanya Al-Fatihah surah 1 dan Al-Baqarah surah 2 | Dataset lengkap 114 surah |
| Kegunaan | Pengujian dan pengembangan | Pemakaian nyata |

Sumber: https://api-docs.quran.com/docs/quickstart/manual-authentication/ dan https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

Izin baca Content produksi bawaan diberikan langsung saat aplikasi Backend/server dibuat di Developer Console, tanpa menunggu persetujuan manual. Persetujuan manual hanya untuk izin produksi tambahan seperti Search, Analytics, App State, atau User API yang mengakses data pengguna. Sumber: https://api-docs.quran.com/docs/quickstart/manual-authentication/

Dua jebakan prelive yang disebut dokumentasi secara eksplisit:

- Kontrak `quran_core:1` menuntut Al-Qur'an kanonis lengkap, 114 surah, 6.236 ayat, teks kata, dan batas navigasi lengkap. Dataset prelive dua surah tidak memenuhi kontrak itu, jadi `quran_core:1` dipakai dari produksi dengan kredensial produksi. Prelive dipakai untuk menguji resource publik lain yang memang diterbitkan di sana.
- Publikasi resource dan riwayat sync berbeda per lingkungan. ID resource contoh produksi jangan dianggap pasti terbit di prelive. Bootstrap hanya mengembalikan resource publik yang cocok dengan filter di lingkungan itu.

Token, kursor, dan cache lokal dipisah per lingkungan, dan `next_page_url` serta `snapshot_url` diikuti di lingkungan yang mengeluarkannya dengan kredensial lingkungan itu. Sumber: https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started/

## Yang belum terverifikasi

- ID terjemahan Bahasa Indonesia Kementerian Agama, termasuk teks persis `author_name`, `name`, dan `slug`-nya di daftar translations. Harus dibaca dari `/resources/translations` produksi dengan token.
- Ada tidaknya tafsir Bahasa Indonesia di daftar tafsirs publik. Harus dicek ke `/resources/tafsirs` produksi dengan token.
- Nilai persis `language_name` untuk Bahasa Indonesia. Contoh resmi hanya menampilkan `english` dan `urdu`.
- Arti nama surah di record `chapter` snapshot quran_core. Contoh resmi hanya menunjukkan `name_simple`, `name_arabic`, dan `verses_count`, dengan catatan baris asli membawa metadata tambahan.
- Nama persis field nomor navigasi pada record `verse` quran_core.
- Nilai `pages_count`, `lines_per_page`, dan `default_font_name` khusus `mushafs:4`.
- Isi record `font_asset` pada mutasi sync mushaf.
- Nama lisensi font UthmanicHafs. Izin bundel bersyaratnya jelas, nama lisensinya tidak disebut sumber resmi yang dicek.
