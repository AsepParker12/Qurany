// English Prayer Guide text, translated faithfully from Yaff's
// corrected Indonesian text in panduan.ts. Arabic and Latin
// transliteration stay as they are. Keys are the exact Indonesian
// strings, so a missing entry is caught by panduan-en.test.ts.
import type { PanduanGuide } from "./panduan";
import type { Language } from "./i18n";

export const PANDUAN_EN: Record<string, string> = {
  "Panduan Wudhu": "Wudu Guide",
  "Dasar & Wudhu": "Basics & Wudu",
  "Niat Berwudu": "Intention for Wudu",
  "Saya niat berwudu untuk menghilangkan hadas kecil sebagai suatu kewajiban karena Allah Ta'ala.":
    "I intend to perform wudu to remove minor impurity as an obligation, for the sake of Allah the Exalted.",
  "Tata Cara Berwudu": "How to Perform Wudu",
  "Mencuci kedua telapak tangan 3 kali.": "Wash both hands 3 times.",
  "Berkumur 3 kali.": "Rinse the mouth 3 times.",
  "Membersihkan hidung 3 kali.": "Clean the nose 3 times.",
  "Membasuh wajah 3 kali, seraya berniat di dalam hati.":
    "Wash the face 3 times, while making the intention in the heart.",
  "Membasuh tangan sampai siku kanan, lalu kiri, masing-masing sebanyak 3 kali.":
    "Wash the arms up to the elbows, right then left, 3 times each.",
  "Mengusap sebagian kepala 1 kali.": "Wipe part of the head once.",
  "Membersihkan kedua telinga 1 kali.": "Clean both ears once.",
  "Membasuh kedua kaki sampai mata kaki kanan, lalu kiri, masing-masing sebanyak 3 kali.":
    "Wash both feet up to the ankles, right then left, 3 times each.",
  "Doa Setelah Berwudu": "Supplication After Wudu",
  "Aku bersaksi tiada Tuhan selain Allah Yang Maha Esa, tiada sekutu bagi-Nya, dan aku bersaksi Muhammad adalah hamba dan utusan-Nya. Ya Allah, jadikanlah aku termasuk orang-orang yang bertobat dan orang-orang yang suci.":
    "I bear witness that there is no god but Allah, the One, with no partner, and I bear witness that Muhammad is His servant and Messenger. O Allah, make me among those who repent and among those who purify themselves.",
  "Bacaan Shalat": "Prayer Recitations",
  "Gerakan dan Bacaan": "Movements and Recitations",
  "Takbiratul ihram": "Opening takbir",
  "Allah Mahabesar.": "Allah is the Greatest.",
  "Doa iftitah": "Opening supplication",
  "Allah Mahabesar sebesar-besarnya, segala puji yang banyak bagi Allah, dan Mahasuci Allah pada waktu pagi dan petang. Aku hadapkan wajahku kepada Zat yang menciptakan langit dan bumi, dengan lurus dan berserah diri, dan aku bukan termasuk orang-orang musyrik. Sesungguhnya shalatku, ibadahku, hidupku, dan matiku hanya untuk Allah, Tuhan semesta alam, tiada sekutu bagi-Nya. Dengan itulah aku diperintahkan, dan aku termasuk orang-orang yang berserah diri.":
    "Allah is the Greatest, most great. All praise, in abundance, belongs to Allah, and glory be to Allah in the morning and the evening. I turn my face toward the One who created the heavens and the earth, upright and surrendering, and I am not among those who associate partners with Allah. Indeed, my prayer, my worship, my life, and my death are only for Allah, Lord of the worlds, with no partner. With that I have been commanded, and I am among those who surrender.",
  "Ta'awudz": "Seeking refuge",
  "Aku berlindung kepada Allah dari setan yang terkutuk.":
    "I seek refuge in Allah from the accursed devil.",
  "Al-Fatihah dan surah pendek": "Al-Fatihah and a short surah",
  "Al-Fatihah tiap rakaat. Surah pendek setelahnya pada rakaat pertama dan kedua.":
    "Al-Fatihah in every rak'ah. A short surah after it in the first and second rak'ah.",
  Ruku: "Bowing",
  "Mahasuci Tuhanku yang Mahagung, dan dengan memuji-Nya.":
    "Glory be to my Lord, the Most Great, and praise be to Him.",
  Iktidal: "Rising from bowing",
  "Allah mendengar orang yang memuji-Nya. Ya Tuhan kami, bagi-Mu segala puji, pujian yang banyak, baik, dan penuh berkah.":
    "Allah hears whoever praises Him. Our Lord, to You belongs all praise, praise that is abundant, good, and full of blessing.",
  Sujud: "Prostration",
  "Mahasuci Tuhanku yang Mahatinggi, dan dengan memuji-Nya.":
    "Glory be to my Lord, the Most High, and praise be to Him.",
  "Duduk antara dua sujud": "Sitting between the two prostrations",
  "Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupilah kekuranganku, angkatlah derajatku, berilah aku rezeki, tunjukilah aku, sehatkanlah aku, dan maafkanlah aku.":
    "My Lord, forgive me, have mercy on me, make up for my shortcomings, raise my rank, grant me provision, guide me, grant me health, and pardon me.",
  "Tahiyat awal": "First tashahhud",
  "Segala penghormatan, keberkahan, shalawat, dan kebaikan adalah milik Allah. Semoga keselamatan, rahmat Allah, dan berkah-Nya tercurah kepadamu wahai Nabi. Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh. Aku bersaksi tiada Tuhan selain Allah, dan aku bersaksi Muhammad adalah utusan Allah. Ya Allah, limpahkanlah shalawat kepada Muhammad.":
    "All greetings, blessings, prayers, and good things belong to Allah. May peace, Allah's mercy, and His blessings be upon you, O Prophet. May peace be upon us and upon Allah's righteous servants. I bear witness that there is no god but Allah, and I bear witness that Muhammad is Allah's Messenger. O Allah, send blessings upon Muhammad.",
  "Tahiyat akhir dan shalawat": "Final tashahhud and blessings",
  "Segala penghormatan, keberkahan, shalawat, dan kebaikan adalah milik Allah. Semoga keselamatan, rahmat Allah, dan berkah-Nya tercurah kepadamu wahai Nabi. Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh. Aku bersaksi tiada Tuhan selain Allah, dan aku bersaksi Muhammad adalah utusan Allah. Ya Allah, limpahkanlah shalawat kepada Muhammad dan keluarga Muhammad sebagaimana Engkau limpahkan kepada Ibrahim dan keluarga Ibrahim. Berkahilah Muhammad dan keluarga Muhammad sebagaimana Engkau berkahi Ibrahim dan keluarga Ibrahim. Di seluruh alam, sesungguhnya Engkau Maha Terpuji lagi Mahamulia.":
    "All greetings, blessings, prayers, and good things belong to Allah. May peace, Allah's mercy, and His blessings be upon you, O Prophet. May peace be upon us and upon Allah's righteous servants. I bear witness that there is no god but Allah, and I bear witness that Muhammad is Allah's Messenger. O Allah, send blessings upon Muhammad and the family of Muhammad, as You sent blessings upon Ibrahim and the family of Ibrahim. Bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim. Throughout the worlds, indeed You are the Most Praiseworthy, the Most Glorious.",
  "Doa sebelum salam": "Supplication before the salam",
  "Ya Allah, aku berlindung kepada-Mu dari azab Jahanam, dari azab kubur, dari fitnah kehidupan dan kematian, dan dari keburukan fitnah Al-Masih Ad-Dajjal.":
    "O Allah, I seek refuge in You from the punishment of Hell, from the punishment of the grave, from the trials of life and death, and from the evil of the trial of the False Messiah, ad-Dajjal.",
  Salam: "Salam",
  "Semoga keselamatan dan rahmat Allah tercurah kepada kalian.":
    "May peace and Allah's mercy be upon you.",
  "Shalat Subuh": "Fajr Prayer",
  "Shalat Fardhu": "Obligatory Prayers",
  Niat: "Intention",
  "Aku niat shalat fardhu Subuh dua rakaat menghadap kiblat, tunai, karena Allah Ta'ala.":
    "I intend to pray the obligatory Fajr prayer, two rak'ahs, facing the qibla, on time, for the sake of Allah the Exalted.",
  "Tata Cara": "How to Pray",
  "Rakaat pertama": "First rak'ah",
  "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi.":
    "Opening takbir, opening supplication, Al-Fatihah and a short surah, bowing, rising, prostration, sitting between the two prostrations, then prostration again.",
  "Rakaat kedua": "Second rak'ah",
  "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal lalu doa qunut, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam.":
    "Stand, Al-Fatihah and a short surah, bowing, rising then the qunut supplication, prostration, sitting between the two prostrations, then prostration again. Sit for the final tashahhud, the supplication before the salam, then salam.",
  "Sesudah salam": "After the salam",
  "Istighfar, zikir, dan doa.": "Seek forgiveness, remember Allah, and supplicate.",
  "Doa Qunut Subuh": "Fajr Qunut Supplication",
  "Doa Qunut": "Qunut Supplication",
  "Ya Allah, berilah aku petunjuk bersama orang-orang yang Engkau beri petunjuk, berilah aku keselamatan bersama orang-orang yang Engkau beri keselamatan, uruslah aku bersama orang-orang yang Engkau urus, berkahilah bagiku apa yang Engkau berikan, dan lindungilah aku dari keburukan apa yang Engkau tetapkan. Sesungguhnya Engkaulah yang menetapkan dan tidak ada yang dapat menetapkan atas-Mu. Sesungguhnya tidak akan hina orang yang Engkau bela, dan tidak akan mulia orang yang Engkau musuhi. Mahaberkah Engkau wahai Tuhan kami, dan Mahatinggi Engkau. Maka bagi-Mu segala puji atas apa yang Engkau tetapkan. Aku memohon ampun kepada-Mu dan bertobat kepada-Mu.":
    "O Allah, guide me among those You have guided, grant me well-being among those You have granted well-being, take care of me among those You take care of, bless me in what You have given, and protect me from the evil of what You have decreed. Indeed, You decree and none can decree over You. Indeed, whoever You support is never humiliated, and whoever You oppose is never honoured. Blessed are You, our Lord, and Exalted are You. To You belongs all praise for what You have decreed. I seek Your forgiveness and repent to You.",
  "Shalat Dzuhur": "Dhuhr Prayer",
  "Aku niat shalat fardhu Dzuhur empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala.":
    "I intend to pray the obligatory Dhuhr prayer, four rak'ahs, facing the qibla, on time, for the sake of Allah the Exalted.",
  "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat awal, lalu berdiri lagi.":
    "Stand, Al-Fatihah and a short surah, bowing, rising, prostration, sitting between the two prostrations, then prostration again. Sit for the first tashahhud, then stand again.",
  "Rakaat ketiga": "Third rak'ah",
  "Berdiri, Al-Fatihah saja, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi.":
    "Stand, Al-Fatihah only, bowing, rising, prostration, sitting between the two prostrations, then prostration again.",
  "Rakaat keempat": "Fourth rak'ah",
  "Berdiri, Al-Fatihah saja, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam.":
    "Stand, Al-Fatihah only, bowing, rising, prostration, sitting between the two prostrations, then prostration again. Sit for the final tashahhud, the supplication before the salam, then salam.",
  "Shalat Ashar": "Asr Prayer",
  "Aku niat shalat fardhu Ashar empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala.":
    "I intend to pray the obligatory Asr prayer, four rak'ahs, facing the qibla, on time, for the sake of Allah the Exalted.",
  "Shalat Maghrib": "Maghrib Prayer",
  "Aku niat shalat fardhu Maghrib tiga rakaat menghadap kiblat, tunai, karena Allah Ta'ala.":
    "I intend to pray the obligatory Maghrib prayer, three rak'ahs, facing the qibla, on time, for the sake of Allah the Exalted.",
  "Shalat Isya": "Isha Prayer",
  "Aku niat shalat fardhu Isya empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala.":
    "I intend to pray the obligatory Isha prayer, four rak'ahs, facing the qibla, on time, for the sake of Allah the Exalted.",
  "Shalat Jumat": "Friday Prayer",
  "Aku niat shalat fardhu Jumat dua rakaat menghadap kiblat, tunai, karena Allah Ta'ala.":
    "I intend to pray the obligatory Friday prayer, two rak'ahs, facing the qibla, on time, for the sake of Allah the Exalted.",
  "Tahiyatul masjid": "Greeting the mosque",
  "Laksanakan dua rakaat saat masuk masjid, sebelum duduk.":
    "Pray two rak'ahs when entering the mosque, before sitting.",
  Khutbah: "Sermon",
  "Dengarkan kedua khutbah dengan tenang.": "Listen to both sermons calmly.",
  "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam.":
    "Stand, Al-Fatihah and a short surah, bowing, rising, prostration, sitting between the two prostrations, then prostration again. Sit for the final tashahhud, the supplication before the salam, then salam.",
  "Shalat Dhuha": "Duha Prayer",
  "Shalat Sunnah": "Voluntary Prayers",
  "Aku niat shalat sunnah Dhuha dua rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary Duha prayer, two rak'ahs, for the sake of Allah the Exalted.",
  "Jumlah rakaat": "Number of rak'ahs",
  "Minimal 2 rakaat, boleh 4, 6, 8, sampai 12 rakaat. Salam tiap 2 rakaat, niat diulang tiap dua rakaat.":
    "At least 2 rak'ahs; 4, 6, 8, up to 12 rak'ahs are allowed. Salam after every 2 rak'ahs, and repeat the intention for each two rak'ahs.",
  "Berdoa memohon rezeki yang halal dan berkah.":
    "Supplicate, asking for lawful and blessed provision.",
  "Shalat Tahajud": "Tahajjud Prayer",
  "Aku niat shalat sunnah Tahajud dua rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary Tahajjud prayer, two rak'ahs, for the sake of Allah the Exalted.",
  "Tidur dulu": "Sleep first",
  "Dikerjakan malam sesudah tidur, lalu berwudu.":
    "Prayed at night after sleeping, then performing wudu.",
  "Boleh diulang dua rakaat salam, ditutup Witir, lalu berdoa.":
    "It may be repeated, two rak'ahs then salam, closed with Witr, then supplication.",
  "Shalat Tarawih": "Tarawih Prayer",
  "Niat dua rakaat": "Intention for two rak'ahs",
  "Aku niat shalat sunnah Tarawih dua rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary Tarawih prayer, two rak'ahs, for the sake of Allah the Exalted.",
  "Niat empat rakaat": "Intention for four rak'ahs",
  "Aku niat shalat sunnah Tarawih empat rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary Tarawih prayer, four rak'ahs, for the sake of Allah the Exalted.",
  "Sesudah Isya": "After Isha",
  "Malam bulan Ramadhan.": "On the nights of Ramadan.",
  "Salam tiap 2 rakaat": "Salam every 2 rak'ahs",
  "Niat dua rakaat, rakaat pertama dan kedua seperti shalat sunnah biasa, tahiyat akhir, lalu salam. Ulangi sampai selesai.":
    "Intend two rak'ahs. The first and second rak'ahs are like an ordinary voluntary prayer, then the final tashahhud, then salam. Repeat until finished.",
  "Salam tiap 4 rakaat": "Salam every 4 rak'ahs",
  "Niat empat rakaat, rakaat pertama sampai keempat seperti shalat empat rakaat, tahiyat awal di rakaat kedua, tahiyat akhir di rakaat keempat, lalu salam. Ulangi sampai selesai.":
    "Intend four rak'ahs. The first to fourth rak'ahs are like a four-rak'ah prayer, with the first tashahhud in the second rak'ah and the final tashahhud in the fourth, then salam. Repeat until finished.",
  "Umumnya 8 atau 20 rakaat, ditutup Witir.":
    "Usually 8 or 20 rak'ahs, closed with Witr.",
  "Shalat Witir": "Witr Prayer",
  "Aku niat shalat sunnah Witir dua rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary Witr prayer, two rak'ahs, for the sake of Allah the Exalted.",
  "Niat satu rakaat": "Intention for one rak'ah",
  "Aku niat shalat sunnah Witir satu rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary Witr prayer, one rak'ah, for the sake of Allah the Exalted.",
  "Pilihan 1 rakaat": "Option of 1 rak'ah",
  "Langsung niat satu rakaat. Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal lalu doa qunut, sujud, duduk antara dua sujud, sujud lagi, tahiyat akhir, salam.":
    "Intend one rak'ah directly. Opening takbir, opening supplication, Al-Fatihah and a short surah, bowing, rising then the qunut supplication, prostration, sitting between the two prostrations, prostration again, final tashahhud, salam.",
  "Pilihan 3 rakaat, dua dulu": "Option of 3 rak'ahs, two first",
  "Niat dua rakaat, kerjakan dua rakaat seperti shalat sunnah biasa, tahiyat akhir, lalu salam.":
    "Intend two rak'ahs, pray two rak'ahs like an ordinary voluntary prayer, final tashahhud, then salam.",
  "Lalu 1 rakaat": "Then 1 rak'ah",
  "Berdiri lagi dengan niat satu rakaat. Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal lalu doa qunut, sujud, duduk antara dua sujud, sujud lagi, tahiyat akhir, salam.":
    "Stand again with the intention of one rak'ah. Opening takbir, opening supplication, Al-Fatihah and a short surah, bowing, rising then the qunut supplication, prostration, sitting between the two prostrations, prostration again, final tashahhud, salam.",
  "Membaca Subhanal malikil quddus tiga kali.":
    "Recite Subhanal malikil quddus three times.",
  "Shalat Idul Fitri": "Eid al-Fitr Prayer",
  "Aku niat shalat sunnah Idul Fitri dua rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary Eid al-Fitr prayer, two rak'ahs, for the sake of Allah the Exalted.",
  "Bacaan di antara takbir": "Recitation between the takbirs",
  "Mahasuci Allah, segala puji bagi Allah, tiada Tuhan selain Allah, Allah Mahabesar.":
    "Glory be to Allah, all praise belongs to Allah, there is no god but Allah, Allah is the Greatest.",
  "Takbiratul ihram, doa iftitah, takbir tambahan tujuh kali diselingi bacaan di antara takbir, Al-Fatihah dan surah pendek dengan suara keras, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi.":
    "Opening takbir, opening supplication, seven additional takbirs interspersed with the recitation between the takbirs, Al-Fatihah and a short surah aloud, bowing, rising, prostration, sitting between the two prostrations, then prostration again.",
  "Berdiri, takbir tambahan lima kali diselingi bacaan di antara takbir, Al-Fatihah dan surah pendek dengan suara keras, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi.":
    "Stand, five additional takbirs interspersed with the recitation between the takbirs, Al-Fatihah and a short surah aloud, bowing, rising, prostration, sitting between the two prostrations, then prostration again.",
  "Tahiyat akhir dan salam": "Final tashahhud and salam",
  "Duduk tahiyat akhir, doa sebelum salam, lalu salam.":
    "Sit for the final tashahhud, the supplication before the salam, then salam.",
  "Sesudah shalat mendengarkan dua khutbah.":
    "After the prayer, listen to the two sermons.",
  "Shalat Idul Adha": "Eid al-Adha Prayer",
  "Aku niat shalat sunnah Idul Adha dua rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary Eid al-Adha prayer, two rak'ahs, for the sake of Allah the Exalted.",
  "Shalat Gerhana Matahari (Kusuf)": "Solar Eclipse Prayer (Kusuf)",
  "Aku niat shalat sunnah gerhana matahari dua rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary solar eclipse prayer, two rak'ahs, for the sake of Allah the Exalted.",
  "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah panjang dengan suara pelan, ruku panjang, iktidal, Al-Fatihah dan surah lebih singkat, ruku kedua, iktidal, sujud, duduk antara dua sujud, sujud lagi.":
    "Opening takbir, opening supplication, Al-Fatihah and a long surah quietly, a long bowing, rising, Al-Fatihah and a shorter surah, a second bowing, rising, prostration, sitting between the two prostrations, then prostration again.",
  "Berdiri, Al-Fatihah dan surah panjang dengan suara pelan, ruku panjang, iktidal, Al-Fatihah dan surah lebih singkat, ruku kedua, iktidal, sujud, duduk antara dua sujud, sujud lagi.":
    "Stand, Al-Fatihah and a long surah quietly, a long bowing, rising, Al-Fatihah and a shorter surah, a second bowing, rising, prostration, sitting between the two prostrations, then prostration again.",
  "Sesudah shalat": "After the prayer",
  "Khutbah, memperbanyak doa, istighfar, dan sedekah.":
    "Sermon, and much supplication, seeking forgiveness, and charity.",
  "Shalat Gerhana Bulan (Khusuf)": "Lunar Eclipse Prayer (Khusuf)",
  "Aku niat shalat sunnah gerhana bulan dua rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary lunar eclipse prayer, two rak'ahs, for the sake of Allah the Exalted.",
  "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah panjang dengan suara keras, ruku panjang, iktidal, Al-Fatihah dan surah lebih singkat, ruku kedua, iktidal, sujud, duduk antara dua sujud, sujud lagi.":
    "Opening takbir, opening supplication, Al-Fatihah and a long surah aloud, a long bowing, rising, Al-Fatihah and a shorter surah, a second bowing, rising, prostration, sitting between the two prostrations, then prostration again.",
  "Berdiri, Al-Fatihah dan surah panjang dengan suara keras, ruku panjang, iktidal, Al-Fatihah dan surah lebih singkat, ruku kedua, iktidal, sujud, duduk antara dua sujud, sujud lagi.":
    "Stand, Al-Fatihah and a long surah aloud, a long bowing, rising, Al-Fatihah and a shorter surah, a second bowing, rising, prostration, sitting between the two prostrations, then prostration again.",
  "Shalat Jenazah Laki-laki": "Funeral Prayer for a Man",
  "Aku niat shalat atas jenazah laki-laki ini empat takbir, fardhu kifayah, karena Allah Ta'ala.":
    "I intend to pray over this deceased man with four takbirs, as a communal obligation, for the sake of Allah the Exalted.",
  "Berdiri menghadap kiblat": "Stand facing the qibla",
  "Jenazah di depan, tanpa ruku dan sujud.":
    "The deceased is in front, with no bowing and no prostration.",
  "Takbir pertama": "First takbir",
  "Niat di hati, lalu membaca Al-Fatihah.":
    "Make the intention in the heart, then recite Al-Fatihah.",
  "Takbir kedua": "Second takbir",
  "Membaca shalawat kepada Nabi Muhammad.":
    "Send blessings upon the Prophet Muhammad.",
  "Takbir ketiga": "Third takbir",
  "Membaca doa untuk jenazah: Allahummaghfir lahu warhamhu wa 'afihi wa'fu 'anhu.":
    "Recite the supplication for the deceased: Allahummaghfir lahu warhamhu wa 'afihi wa'fu 'anhu.",
  "Takbir keempat": "Fourth takbir",
  "Membaca doa: Allahumma la tahrimna ajrahu wa la taftinna ba'dahu waghfir lana wa lahu, lalu salam.":
    "Recite the supplication: Allahumma la tahrimna ajrahu wa la taftinna ba'dahu waghfir lana wa lahu, then salam.",
  "Shalat Jenazah Perempuan": "Funeral Prayer for a Woman",
  "Aku niat shalat atas jenazah perempuan ini empat takbir, fardhu kifayah, karena Allah Ta'ala.":
    "I intend to pray over this deceased woman with four takbirs, as a communal obligation, for the sake of Allah the Exalted.",
  "Membaca doa untuk jenazah: Allahummaghfir laha warhamha wa 'afiha wa'fu 'anha.":
    "Recite the supplication for the deceased: Allahummaghfir laha warhamha wa 'afiha wa'fu 'anha.",
  "Membaca doa: Allahumma la tahrimna ajraha wa la taftinna ba'daha waghfir lana wa laha, lalu salam.":
    "Recite the supplication: Allahumma la tahrimna ajraha wa la taftinna ba'daha waghfir lana wa laha, then salam.",
  "Shalat Tahiyatul Masjid": "Greeting the Mosque Prayer",
  "Aku niat shalat sunnah Tahiyatul Masjid dua rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary greeting-the-mosque prayer, two rak'ahs, for the sake of Allah the Exalted.",
  "Saat masuk masjid": "When entering the mosque",
  "Sebelum duduk.": "Before sitting.",
  "Shalat Qabliyah Subuh": "Voluntary Prayer Before Fajr",
  "Aku niat shalat sunnah Subuh dua rakaat sebelum Subuh karena Allah Ta'ala.":
    "I intend to pray the voluntary Fajr prayer, two rak'ahs before Fajr, for the sake of Allah the Exalted.",
  "Sebelum Subuh": "Before Fajr",
  "Sesudah masuk waktu Subuh.": "After the time of Fajr has begun.",
  "Shalat Qabliyah Dzuhur": "Voluntary Prayer Before Dhuhr",
  "Aku niat shalat sunnah Dzuhur dua rakaat sebelum Dzuhur karena Allah Ta'ala.":
    "I intend to pray the voluntary Dhuhr prayer, two rak'ahs before Dhuhr, for the sake of Allah the Exalted.",
  "Sebelum Dzuhur": "Before Dhuhr",
  "Sesudah masuk waktu Dzuhur.": "After the time of Dhuhr has begun.",
  "Shalat Ba'diyah Dzuhur": "Voluntary Prayer After Dhuhr",
  "Aku niat shalat sunnah Dzuhur dua rakaat sesudah Dzuhur karena Allah Ta'ala.":
    "I intend to pray the voluntary Dhuhr prayer, two rak'ahs after Dhuhr, for the sake of Allah the Exalted.",
  "Sesudah Dzuhur": "After Dhuhr",
  "Sesudah zikir shalat Dzuhur.": "After the remembrance following the Dhuhr prayer.",
  "Shalat Qabliyah Ashar": "Voluntary Prayer Before Asr",
  "Aku niat shalat sunnah Ashar dua rakaat sebelum Ashar karena Allah Ta'ala.":
    "I intend to pray the voluntary Asr prayer, two rak'ahs before Asr, for the sake of Allah the Exalted.",
  "Sebelum Ashar": "Before Asr",
  "Sesudah masuk waktu Ashar.": "After the time of Asr has begun.",
  "Shalat Ba'diyah Maghrib": "Voluntary Prayer After Maghrib",
  "Aku niat shalat sunnah Maghrib dua rakaat sesudah Maghrib karena Allah Ta'ala.":
    "I intend to pray the voluntary Maghrib prayer, two rak'ahs after Maghrib, for the sake of Allah the Exalted.",
  "Sesudah Maghrib": "After Maghrib",
  "Sesudah zikir shalat Maghrib.": "After the remembrance following the Maghrib prayer.",
  "Shalat Qabliyah Isya": "Voluntary Prayer Before Isha",
  "Aku niat shalat sunnah Isya dua rakaat sebelum Isya karena Allah Ta'ala.":
    "I intend to pray the voluntary Isha prayer, two rak'ahs before Isha, for the sake of Allah the Exalted.",
  "Sebelum Isya": "Before Isha",
  "Sesudah masuk waktu Isya.": "After the time of Isha has begun.",
  "Shalat Ba'diyah Isya": "Voluntary Prayer After Isha",
  "Aku niat shalat sunnah Isya dua rakaat sesudah Isya karena Allah Ta'ala.":
    "I intend to pray the voluntary Isha prayer, two rak'ahs after Isha, for the sake of Allah the Exalted.",
  "Sesudah zikir shalat Isya.": "After the remembrance following the Isha prayer.",
  "Shalat Hajat": "Prayer of Need",
  "Aku niat shalat sunnah Hajat dua rakaat tunai karena Allah Ta'ala.":
    "I intend to pray the voluntary prayer of need, two rak'ahs, on time, for the sake of Allah the Exalted.",
  "Shalawat, lalu berdoa memohon keperluan sendiri dengan khusyuk.":
    "Send blessings, then supplicate for your own need with humility.",
  "Shalat Taubat": "Prayer of Repentance",
  "Aku niat shalat sunnah Taubat dua rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary prayer of repentance, two rak'ahs, for the sake of Allah the Exalted.",
  "Istighfar berulang-ulang, menyesali dosa, bertekad tidak mengulanginya.":
    "Seek forgiveness repeatedly, regret the sin, and resolve not to repeat it.",
  "Shalat Istikharah": "Istikharah Prayer",
  "Aku niat shalat sunnah Istikharah dua rakaat karena Allah Ta'ala.":
    "I intend to pray the voluntary Istikharah prayer, two rak'ahs, for the sake of Allah the Exalted.",
  "Membaca doa istikharah sambil menyebut keperluan yang dipertimbangkan.":
    "Recite the Istikharah supplication while mentioning the matter being considered.",
  "Shalat Jamak Taqdim (Zuhur dan Ashar)": "Combining Early (Dhuhr and Asr)",
  "Jamak & Qashar": "Combining & Shortening",
  "Niat Zuhur": "Intention for Dhuhr",
  "Saya niat shalat fardhu Zuhur empat rakaat dikumpulkan dengan Ashar secara Jamak Taqdim karena Allah Ta'ala.":
    "I intend to pray the obligatory Dhuhr prayer, four rak'ahs, combined with Asr by combining early, for the sake of Allah the Exalted.",
  "Niat Ashar": "Intention for Asr",
  "Saya niat shalat fardhu Ashar empat rakaat dikumpulkan dengan Zuhur secara Jamak Taqdim karena Allah Ta'ala.":
    "I intend to pray the obligatory Asr prayer, four rak'ahs, combined with Dhuhr by combining early, for the sake of Allah the Exalted.",
  "Syarat Untuk": "Condition",
  "musafir, perjalanan sekitar 80 sampai 90 km dan sudah keluar batas kota.":
    "a traveller, on a journey of about 80 to 90 km, who has left the city boundary.",
  "Shalat Zuhur di waktunya": "Pray Dhuhr in its time",
  "Niatkan jamak di dalam hati ketika melaksanakan shalat pertama.":
    "Intend combining in the heart while performing the first prayer.",
  "Langsung shalat Ashar": "Pray Asr straight after",
  "Setelah salam, segera kumandangkan iqamah untuk shalat berikutnya. Jangan diselingi jeda yang lama dan jangan membalik urutan shalat.":
    "After the salam, immediately call the iqamah for the next prayer. Do not allow a long gap in between, and do not reverse the order of the prayers.",
  "Shalat Jamak Takhir (Zuhur dan Ashar)": "Combining Late (Dhuhr and Asr)",
  "Saya niat shalat fardhu Zuhur empat rakaat dikumpulkan dengan Ashar secara Jamak Takhir karena Allah Ta'ala.":
    "I intend to pray the obligatory Dhuhr prayer, four rak'ahs, combined with Asr by combining late, for the sake of Allah the Exalted.",
  "Saya niat shalat fardhu Ashar empat rakaat dikumpulkan dengan Zuhur secara Jamak Takhir karena Allah Ta'ala.":
    "I intend to pray the obligatory Asr prayer, four rak'ahs, combined with Dhuhr by combining late, for the sake of Allah the Exalted.",
  "Niat mengakhirkan Zuhur": "Intend to delay Dhuhr",
  "Niatkan untuk mengakhirkan shalat Zuhur selagi masih berada dalam waktu Zuhur.":
    "Intend to delay the Dhuhr prayer while still within the time of Dhuhr.",
  "Di waktu Ashar": "In the time of Asr",
  "Laksanakan shalat Zuhur terlebih dahulu, kemudian langsung shalat Ashar tanpa jeda yang lama.":
    "Perform the Dhuhr prayer first, then pray Asr straight after without a long gap.",
  "Shalat Jamak Taqdim (Maghrib dan Isya)": "Combining Early (Maghrib and Isha)",
  "Niat Maghrib": "Intention for Maghrib",
  "Saya niat shalat fardhu Maghrib tiga rakaat dikumpulkan dengan Isya secara Jamak Taqdim karena Allah Ta'ala.":
    "I intend to pray the obligatory Maghrib prayer, three rak'ahs, combined with Isha by combining early, for the sake of Allah the Exalted.",
  "Niat Isya": "Intention for Isha",
  "Saya niat shalat fardhu Isya empat rakaat dikumpulkan dengan Maghrib secara Jamak Taqdim karena Allah Ta'ala.":
    "I intend to pray the obligatory Isha prayer, four rak'ahs, combined with Maghrib by combining early, for the sake of Allah the Exalted.",
  "Shalat Maghrib di waktunya": "Pray Maghrib in its time",
  "Langsung shalat Isya": "Pray Isha straight after",
  "Shalat Jamak Takhir (Maghrib dan Isya)": "Combining Late (Maghrib and Isha)",
  "Saya niat shalat fardhu Maghrib tiga rakaat dikumpulkan dengan Isya secara Jamak Takhir karena Allah Ta'ala.":
    "I intend to pray the obligatory Maghrib prayer, three rak'ahs, combined with Isha by combining late, for the sake of Allah the Exalted.",
  "Saya niat shalat fardhu Isya empat rakaat dikumpulkan dengan Maghrib secara Jamak Takhir karena Allah Ta'ala.":
    "I intend to pray the obligatory Isha prayer, four rak'ahs, combined with Maghrib by combining late, for the sake of Allah the Exalted.",
  "Niat mengakhirkan Maghrib": "Intend to delay Maghrib",
  "Niatkan untuk mengakhirkan shalat Maghrib selagi masih berada dalam waktu Maghrib.":
    "Intend to delay the Maghrib prayer while still within the time of Maghrib.",
  "Di waktu Isya": "In the time of Isha",
  "Laksanakan shalat Maghrib terlebih dahulu, kemudian langsung shalat Isya tanpa jeda yang lama.":
    "Perform the Maghrib prayer first, then pray Isha straight after without a long gap.",
  "Shalat Qashar": "Shortening the Prayer",
  "Niat Qashar Zuhur": "Intention to Shorten Dhuhr",
  "Saya niat shalat fardhu Zuhur dua rakaat diqashar karena Allah Ta'ala.":
    "I intend to pray the obligatory Dhuhr prayer, two rak'ahs shortened, for the sake of Allah the Exalted.",
  "Yang diqashar": "What is shortened",
  "Shalat Zuhur, Ashar, dan Isya masing-masing dilaksanakan sebanyak dua rakaat. Shalat Maghrib tetap tiga rakaat, sedangkan shalat Subuh tetap dua rakaat.":
    "Dhuhr, Asr, and Isha are each performed as two rak'ahs. Maghrib remains three rak'ahs, while Fajr remains two rak'ahs.",
  "Shalat Jamak Qashar": "Combining and Shortening",
  "Saya niat shalat fardhu Zuhur dua rakaat diqashar dikumpulkan dengan Ashar secara Jamak Taqdim karena Allah Ta'ala.":
    "I intend to pray the obligatory Dhuhr prayer, two rak'ahs shortened, combined with Asr by combining early, for the sake of Allah the Exalted.",
  "Saya niat shalat fardhu Ashar dua rakaat diqashar dikumpulkan dengan Zuhur secara Jamak Taqdim karena Allah Ta'ala.":
    "I intend to pray the obligatory Asr prayer, two rak'ahs shortened, combined with Dhuhr by combining early, for the sake of Allah the Exalted.",
  Taqdim: "Combining early",
  "Di waktu shalat pertama: shalat pertama diqashar, salam, langsung shalat kedua diqashar, tidak diselingi jeda lama.":
    "In the time of the first prayer: the first prayer is shortened, salam, then the second prayer is shortened straight after, with no long gap in between.",
  Takhir: "Combining late",
  "Niat mengakhirkan di waktu shalat pertama. Di waktu shalat kedua: shalat pertama diqashar, lalu langsung shalat kedua diqashar.":
    "Intend to delay within the time of the first prayer. In the time of the second prayer: the first prayer is shortened, then the second prayer is shortened straight after.",
  "Maghrib dan Isya": "Maghrib and Isha",
  "Shalat Maghrib tetap tiga rakaat, sedangkan shalat Isya diqashar menjadi dua rakaat. Subuh tidak dijamak.":
    "Maghrib remains three rak'ahs, while Isha is shortened to two rak'ahs. Fajr is not combined.",
};

export function panduanText(text: string, language: Language): string {
  return language === "en" ? (PANDUAN_EN[text] ?? text) : text;
}

// Salinan panduan dalam bahasa pilihan. Arab dan latin tidak
// diubah, Indonesia persis data aslinya.
export function localizePanduan(
  guide: PanduanGuide,
  language: Language,
): PanduanGuide {
  if (language !== "en") return guide;
  const t = (text: string) => panduanText(text, language);
  return {
    ...guide,
    title: t(guide.title),
    category: t(guide.category),
    sections: guide.sections.map((section) => ({
      ...section,
      title: t(section.title),
      readings: section.readings?.map((reading) => ({
        ...reading,
        title: t(reading.title),
        meaning: reading.meaning ? t(reading.meaning) : reading.meaning,
      })),
      steps: section.steps?.map((step) => ({
        title: t(step.title),
        detail: step.detail ? t(step.detail) : step.detail,
      })),
      bullets: section.bullets?.map((bullet) => ({
        title: t(bullet.title),
        detail: bullet.detail ? t(bullet.detail) : bullet.detail,
      })),
    })),
  };
}
