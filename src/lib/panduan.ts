// Data Panduan Shalat dari file perbaikan Yaff 17 Des 2026.
// Isi persis file itu: niat dan bacaan Arab latin arti, lalu
// Tata Cara poin pendek. Sumber tidak ditampilkan di isi
// panduan, sudah ada di Tentang Aplikasi.

export type PanduanReading = {
  title: string;
  arabic?: string;
  latin?: string;
  meaning?: string;
};

export type PanduanStep = {
  title: string;
  detail?: string;
};

export type PanduanSection = {
  title: string;
  readings?: PanduanReading[];
  numberedReadings?: boolean;
  steps?: PanduanStep[];
  bullets?: PanduanStep[];
};

export type PanduanGuide = {
  id: string;
  title: string;
  category: string;
  sections: PanduanSection[];
  source: string;
};

export const PANDUAN_CATEGORIES = [
  "Dasar & Wudhu",
  "Shalat Fardhu",
  "Shalat Sunnah",
  "Jamak & Qashar",
] as const;

export const PANDUAN_GUIDES: PanduanGuide[] = [
  {
    "id": "wudhu",
    "title": "Panduan Wudhu",
    "category": "Dasar & Wudhu",
    "sections": [
      {
        "title": "Niat Berwudu",
        "readings": [
          {
            "title": "Niat Berwudu",
            "arabic": "نَوَيْتُ الْوُضُوءَ لِرَفْعِ الْحَدَثِ الْأَصْغَرِ فَرْضًا لِلَّهِ تَعَالَى",
            "latin": "Nawaitul wudhuu'a li raf'il hadatsil ashghari fardhan lillaahi ta'aalaa.",
            "meaning": "Saya niat berwudu untuk menghilangkan hadas kecil sebagai suatu kewajiban karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara Berwudu",
        "steps": [
          {
            "title": "Mencuci kedua telapak tangan 3 kali."
          },
          {
            "title": "Berkumur 3 kali."
          },
          {
            "title": "Membersihkan hidung 3 kali."
          },
          {
            "title": "Membasuh wajah 3 kali, seraya berniat di dalam hati."
          },
          {
            "title": "Membasuh tangan sampai siku kanan, lalu kiri, masing-masing sebanyak 3 kali."
          },
          {
            "title": "Mengusap sebagian kepala 1 kali."
          },
          {
            "title": "Membersihkan kedua telinga 1 kali."
          },
          {
            "title": "Membasuh kedua kaki sampai mata kaki kanan, lalu kiri, masing-masing sebanyak 3 kali."
          }
        ]
      },
      {
        "title": "Doa Setelah Berwudu",
        "readings": [
          {
            "title": "Doa Setelah Berwudu",
            "arabic": "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ. اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ، وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ",
            "latin": "Asyhadu an la ilaha illallahu wahdahu la syarika lahu, wa asyhadu anna Muhammadan 'abduhu wa rasuluh. Allahummaj'alni minat tawwabin, waj'alni minal mutathahhirin.",
            "meaning": "Aku bersaksi tiada Tuhan selain Allah Yang Maha Esa, tiada sekutu bagi-Nya, dan aku bersaksi Muhammad adalah hamba dan utusan-Nya. Ya Allah, jadikanlah aku termasuk orang-orang yang bertobat dan orang-orang yang suci."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "bacaan-shalat",
    "title": "Bacaan Shalat",
    "category": "Dasar & Wudhu",
    "sections": [
      {
        "title": "Gerakan dan Bacaan",
        "numberedReadings": true,
        "readings": [
          {
            "title": "Takbiratul ihram",
            "arabic": "اللَّهُ أَكْبَرُ",
            "latin": "Allahu akbar.",
            "meaning": "Allah Mahabesar."
          },
          {
            "title": "Doa iftitah",
            "arabic": "اللَّهُ أَكْبَرُ كَبِيرًا، وَالْحَمْدُ لِلَّهِ كَثِيرًا، وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلًا. إِنِّي وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ، إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ، لَا شَرِيكَ لَهُ، وَبِذَلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ",
            "latin": "Allahu akbar kabira, walhamdu lillahi katsira, wa subhanallahi bukratan wa ashila. Inni wajjahtu wajhiya lilladzi fatharas samawati wal ardha hanifan musliman wa ma ana minal musyrikin. Inna shalati wa nusuki wa mahyaya wa mamati lillahi rabbil 'alamin, la syarika lahu, wa bidzalika umirtu wa ana minal muslimin.",
            "meaning": "Allah Mahabesar sebesar-besarnya, segala puji yang banyak bagi Allah, dan Mahasuci Allah pada waktu pagi dan petang. Aku hadapkan wajahku kepada Zat yang menciptakan langit dan bumi, dengan lurus dan berserah diri, dan aku bukan termasuk orang-orang musyrik. Sesungguhnya shalatku, ibadahku, hidupku, dan matiku hanya untuk Allah, Tuhan semesta alam, tiada sekutu bagi-Nya. Dengan itulah aku diperintahkan, dan aku termasuk orang-orang yang berserah diri."
          },
          {
            "title": "Ta'awudz",
            "arabic": "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ",
            "latin": "A'udzu billahi minasy syaithanir rajim.",
            "meaning": "Aku berlindung kepada Allah dari setan yang terkutuk."
          },
          {
            "title": "Al-Fatihah dan surah pendek",
            "meaning": "Al-Fatihah tiap rakaat. Surah pendek setelahnya pada rakaat pertama dan kedua."
          },
          {
            "title": "Ruku",
            "arabic": "سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ",
            "latin": "Subhana rabbiyal 'azhim wa bihamdih.",
            "meaning": "Mahasuci Tuhanku yang Mahagung, dan dengan memuji-Nya."
          },
          {
            "title": "Iktidal",
            "arabic": "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ. رَبَّنَا وَلَكَ الْحَمْدُ، حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ",
            "latin": "Sami'allahu liman hamidah. Rabbana wa lakal hamd, hamdan katsiran thayyiban mubarakan fih.",
            "meaning": "Allah mendengar orang yang memuji-Nya. Ya Tuhan kami, bagi-Mu segala puji, pujian yang banyak, baik, dan penuh berkah."
          },
          {
            "title": "Sujud",
            "arabic": "سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ",
            "latin": "Subhana rabbiyal a'la wa bihamdih.",
            "meaning": "Mahasuci Tuhanku yang Mahatinggi, dan dengan memuji-Nya."
          },
          {
            "title": "Duduk antara dua sujud",
            "arabic": "رَبِّ اغْفِرْ لِي، وَارْحَمْنِي، وَاجْبُرْنِي، وَارْفَعْنِي، وَارْزُقْنِي، وَاهْدِنِي، وَعَافِنِي، وَاعْفُ عَنِّي",
            "latin": "Rabbighfir li, warhamni, wajburni, warfa'ni, warzuqni, wahdini, wa 'afini, wa'fu 'anni.",
            "meaning": "Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupilah kekuranganku, angkatlah derajatku, berilah aku rezeki, tunjukilah aku, sehatkanlah aku, dan maafkanlah aku."
          },
          {
            "title": "Tahiyat awal",
            "arabic": "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ. اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",
            "latin": "At-tahiyyatul mubarakatush shalawatuth thayyibatu lillah. As-salamu 'alaika ayyuhan nabiyyu wa rahmatullahi wa barakatuh. As-salamu 'alaina wa 'ala 'ibadillahish shalihin. Asyhadu an la ilaha illallah, wa asyhadu anna Muhammadar rasulullah. Allahumma shalli 'ala Muhammad.",
            "meaning": "Segala penghormatan, keberkahan, shalawat, dan kebaikan adalah milik Allah. Semoga keselamatan, rahmat Allah, dan berkah-Nya tercurah kepadamu wahai Nabi. Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh. Aku bersaksi tiada Tuhan selain Allah, dan aku bersaksi Muhammad adalah utusan Allah. Ya Allah, limpahkanlah shalawat kepada Muhammad."
          },
          {
            "title": "Tahiyat akhir dan shalawat",
            "arabic": "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ. اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
            "latin": "At-tahiyyatul mubarakatush shalawatuth thayyibatu lillah. As-salamu 'alaika ayyuhan nabiyyu wa rahmatullahi wa barakatuh. As-salamu 'alaina wa 'ala 'ibadillahish shalihin. Asyhadu an la ilaha illallah, wa asyhadu anna Muhammadar rasulullah. Allahumma shalli 'ala Muhammad wa 'ala ali Muhammad, kama shallaita 'ala Ibrahim wa 'ala ali Ibrahim, wa barik 'ala Muhammad wa 'ala ali Muhammad, kama barakta 'ala Ibrahim wa 'ala ali Ibrahim, fil 'alamina innaka hamidun majid.",
            "meaning": "Segala penghormatan, keberkahan, shalawat, dan kebaikan adalah milik Allah. Semoga keselamatan, rahmat Allah, dan berkah-Nya tercurah kepadamu wahai Nabi. Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh. Aku bersaksi tiada Tuhan selain Allah, dan aku bersaksi Muhammad adalah utusan Allah. Ya Allah, limpahkanlah shalawat kepada Muhammad dan keluarga Muhammad sebagaimana Engkau limpahkan kepada Ibrahim dan keluarga Ibrahim. Berkahilah Muhammad dan keluarga Muhammad sebagaimana Engkau berkahi Ibrahim dan keluarga Ibrahim. Di seluruh alam, sesungguhnya Engkau Maha Terpuji lagi Mahamulia."
          },
          {
            "title": "Doa sebelum salam",
            "arabic": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ",
            "latin": "Allahumma inni a'udzu bika min 'adzabi jahannam, wa min 'adzabil qabri, wa min fitnatil mahya wal mamat, wa min syarri fitnatil masihid dajjal.",
            "meaning": "Ya Allah, aku berlindung kepada-Mu dari azab Jahanam, dari azab kubur, dari fitnah kehidupan dan kematian, dan dari keburukan fitnah Al-Masih Ad-Dajjal."
          },
          {
            "title": "Salam",
            "arabic": "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
            "latin": "As-salamu 'alaikum wa rahmatullah.",
            "meaning": "Semoga keselamatan dan rahmat Allah tercurah kepada kalian."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "subuh",
    "title": "Shalat Subuh",
    "category": "Shalat Fardhu",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي فَرْضَ الصُّبْحِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhash shubhi rak'ataini mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat fardhu Subuh dua rakaat menghadap kiblat, tunai, karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal lalu doa qunut, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Istighfar, zikir, dan doa."
          }
        ]
      },
      {
        "title": "Doa Qunut Subuh",
        "readings": [
          {
            "title": "Doa Qunut",
            "arabic": "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، وَلَا يَعِزُّ مَنْ عَادَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ، فَلَكَ الْحَمْدُ عَلَى مَا قَضَيْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ",
            "latin": "Allahummahdini fiman hadait, wa 'afini fiman 'afait, wa tawallani fiman tawallait, wa barik li fima a'thait, wa qini syarra ma qadhait, fa innaka taqdhi wa la yuqdha 'alaik, wa innahu la yadzillu man walait, wa la ya'izzu man 'adait, tabarakta rabbana wa ta'alait, fa lakal hamdu 'ala ma qadhait, astaghfiruka wa atubu ilaik.",
            "meaning": "Ya Allah, berilah aku petunjuk bersama orang-orang yang Engkau beri petunjuk, berilah aku keselamatan bersama orang-orang yang Engkau beri keselamatan, uruslah aku bersama orang-orang yang Engkau urus, berkahilah bagiku apa yang Engkau berikan, dan lindungilah aku dari keburukan apa yang Engkau tetapkan. Sesungguhnya Engkaulah yang menetapkan dan tidak ada yang dapat menetapkan atas-Mu. Sesungguhnya tidak akan hina orang yang Engkau bela, dan tidak akan mulia orang yang Engkau musuhi. Mahaberkah Engkau wahai Tuhan kami, dan Mahatinggi Engkau. Maka bagi-Mu segala puji atas apa yang Engkau tetapkan. Aku memohon ampun kepada-Mu dan bertobat kepada-Mu."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "dzuhur",
    "title": "Shalat Dzuhur",
    "category": "Shalat Fardhu",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhazh zhuhri arba'a raka'atin mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat fardhu Dzuhur empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat awal, lalu berdiri lagi."
          },
          {
            "title": "Rakaat ketiga",
            "detail": "Berdiri, Al-Fatihah saja, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat keempat",
            "detail": "Berdiri, Al-Fatihah saja, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Istighfar, zikir, dan doa."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "ashar",
    "title": "Shalat Ashar",
    "category": "Shalat Fardhu",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhal 'ashri arba'a raka'atin mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat fardhu Ashar empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat awal, lalu berdiri lagi."
          },
          {
            "title": "Rakaat ketiga",
            "detail": "Berdiri, Al-Fatihah saja, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat keempat",
            "detail": "Berdiri, Al-Fatihah saja, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Istighfar, zikir, dan doa."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "maghrib",
    "title": "Shalat Maghrib",
    "category": "Shalat Fardhu",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhal maghribi tsalatsa raka'atin mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat fardhu Maghrib tiga rakaat menghadap kiblat, tunai, karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat awal, lalu berdiri lagi."
          },
          {
            "title": "Rakaat ketiga",
            "detail": "Berdiri, Al-Fatihah saja, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Istighfar, zikir, dan doa."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "isya",
    "title": "Shalat Isya",
    "category": "Shalat Fardhu",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhal 'isya'i arba'a raka'atin mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat fardhu Isya empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat awal, lalu berdiri lagi."
          },
          {
            "title": "Rakaat ketiga",
            "detail": "Berdiri, Al-Fatihah saja, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat keempat",
            "detail": "Berdiri, Al-Fatihah saja, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Istighfar, zikir, dan doa."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "jumat",
    "title": "Shalat Jumat",
    "category": "Shalat Fardhu",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي فَرْضَ الْجُمُعَةِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhal jum'ati rak'ataini mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat fardhu Jumat dua rakaat menghadap kiblat, tunai, karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Tahiyatul masjid",
            "detail": "Laksanakan dua rakaat saat masuk masjid, sebelum duduk."
          },
          {
            "title": "Khutbah",
            "detail": "Dengarkan kedua khutbah dengan tenang."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Istighfar, zikir, dan doa."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "dhuha",
    "title": "Shalat Dhuha",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الضُّحَى رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatadh dhuha rak'ataini lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Dhuha dua rakaat karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Jumlah rakaat",
            "detail": "Minimal 2 rakaat, boleh 4, 6, 8, sampai 12 rakaat. Salam tiap 2 rakaat, niat diulang tiap dua rakaat."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Berdoa memohon rezeki yang halal dan berkah."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "tahajud",
    "title": "Shalat Tahajud",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ التَّهَجُّدِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatat tahajjudi rak'ataini lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Tahajud dua rakaat karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Tidur dulu",
            "detail": "Dikerjakan malam sesudah tidur, lalu berwudu."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Boleh diulang dua rakaat salam, ditutup Witir, lalu berdoa."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "tarawih",
    "title": "Shalat Tarawih",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat dua rakaat",
            "arabic": "أُصَلِّي سُنَّةَ التَّرَاوِيحِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatat tarawihi rak'ataini lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Tarawih dua rakaat karena Allah Ta'ala."
          },
          {
            "title": "Niat empat rakaat",
            "arabic": "أُصَلِّي سُنَّةَ التَّرَاوِيحِ أَرْبَعَ رَكَعَاتٍ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatat tarawihi arba'a raka'atin lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Tarawih empat rakaat karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Sesudah Isya",
            "detail": "Malam bulan Ramadhan."
          },
          {
            "title": "Salam tiap 2 rakaat",
            "detail": "Niat dua rakaat, rakaat pertama dan kedua seperti shalat sunnah biasa, tahiyat akhir, lalu salam. Ulangi sampai selesai."
          },
          {
            "title": "Salam tiap 4 rakaat",
            "detail": "Niat empat rakaat, rakaat pertama sampai keempat seperti shalat empat rakaat, tahiyat awal di rakaat kedua, tahiyat akhir di rakaat keempat, lalu salam. Ulangi sampai selesai."
          },
          {
            "title": "Jumlah rakaat",
            "detail": "Umumnya 8 atau 20 rakaat, ditutup Witir."
          }
        ]
      }
    ],
    "source": "MUI"
  },
  {
    "id": "witir",
    "title": "Shalat Witir",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat dua rakaat",
            "arabic": "أُصَلِّي سُنَّةً مِنَ الْوِتْرِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatan minal witri rak'ataini lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Witir dua rakaat karena Allah Ta'ala."
          },
          {
            "title": "Niat satu rakaat",
            "arabic": "أُصَلِّي سُنَّةَ الْوِتْرِ رَكْعَةً لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatal witri rak'atan lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Witir satu rakaat karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Pilihan 1 rakaat",
            "detail": "Langsung niat satu rakaat. Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal lalu doa qunut, sujud, duduk antara dua sujud, sujud lagi, tahiyat akhir, salam."
          },
          {
            "title": "Pilihan 3 rakaat, dua dulu",
            "detail": "Niat dua rakaat, kerjakan dua rakaat seperti shalat sunnah biasa, tahiyat akhir, lalu salam."
          },
          {
            "title": "Lalu 1 rakaat",
            "detail": "Berdiri lagi dengan niat satu rakaat. Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal lalu doa qunut, sujud, duduk antara dua sujud, sujud lagi, tahiyat akhir, salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Membaca Subhanal malikil quddus tiga kali."
          }
        ]
      }
    ],
    "source": "MUI"
  },
  {
    "id": "idul-fitri",
    "title": "Shalat Idul Fitri",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةً لِعِيدِ الْفِطْرِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatan li'idil fithri rak'ataini lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Idul Fitri dua rakaat karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Bacaan di antara takbir",
        "readings": [
          {
            "title": "Bacaan di antara takbir",
            "arabic": "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ",
            "latin": "Subhanallah, walhamdulillah, wa la ilaha illallah, wallahu akbar.",
            "meaning": "Mahasuci Allah, segala puji bagi Allah, tiada Tuhan selain Allah, Allah Mahabesar."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, takbir tambahan tujuh kali diselingi bacaan di antara takbir, Al-Fatihah dan surah pendek dengan suara keras, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, takbir tambahan lima kali diselingi bacaan di antara takbir, Al-Fatihah dan surah pendek dengan suara keras, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Tahiyat akhir dan salam",
            "detail": "Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Khutbah",
            "detail": "Sesudah shalat mendengarkan dua khutbah."
          }
        ]
      }
    ],
    "source": "MUI"
  },
  {
    "id": "idul-adha",
    "title": "Shalat Idul Adha",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةً لِعِيدِ الْأَضْحَى رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatan li'idil adha rak'ataini lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Idul Adha dua rakaat karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Bacaan di antara takbir",
        "readings": [
          {
            "title": "Bacaan di antara takbir",
            "arabic": "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ",
            "latin": "Subhanallah, walhamdulillah, wa la ilaha illallah, wallahu akbar.",
            "meaning": "Mahasuci Allah, segala puji bagi Allah, tiada Tuhan selain Allah, Allah Mahabesar."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, takbir tambahan tujuh kali diselingi bacaan di antara takbir, Al-Fatihah dan surah pendek dengan suara keras, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, takbir tambahan lima kali diselingi bacaan di antara takbir, Al-Fatihah dan surah pendek dengan suara keras, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Tahiyat akhir dan salam",
            "detail": "Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Khutbah",
            "detail": "Sesudah shalat mendengarkan dua khutbah."
          }
        ]
      }
    ],
    "source": "MUI"
  },
  {
    "id": "gerhana-matahari",
    "title": "Shalat Gerhana Matahari (Kusuf)",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الْكُسُوفِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatal kusufi rak'ataini lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah gerhana matahari dua rakaat karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah panjang dengan suara pelan, ruku panjang, iktidal, Al-Fatihah dan surah lebih singkat, ruku kedua, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah panjang dengan suara pelan, ruku panjang, iktidal, Al-Fatihah dan surah lebih singkat, ruku kedua, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Tahiyat akhir dan salam",
            "detail": "Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah shalat",
            "detail": "Khutbah, memperbanyak doa, istighfar, dan sedekah."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "gerhana-bulan",
    "title": "Shalat Gerhana Bulan (Khusuf)",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الْخُسُوفِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatal khusufi rak'ataini lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah gerhana bulan dua rakaat karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah panjang dengan suara keras, ruku panjang, iktidal, Al-Fatihah dan surah lebih singkat, ruku kedua, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah panjang dengan suara keras, ruku panjang, iktidal, Al-Fatihah dan surah lebih singkat, ruku kedua, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Tahiyat akhir dan salam",
            "detail": "Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah shalat",
            "detail": "Khutbah, memperbanyak doa, istighfar, dan sedekah."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "jenazah-laki-laki",
    "title": "Shalat Jenazah Laki-laki",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي عَلَى هَذَا الْمَيِّتِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli 'ala hadzal mayyiti arba'a takbiratin fardhal kifayati lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat atas jenazah laki-laki ini empat takbir, fardhu kifayah, karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Berdiri menghadap kiblat",
            "detail": "Jenazah di depan, tanpa ruku dan sujud."
          },
          {
            "title": "Takbir pertama",
            "detail": "Niat di hati, lalu membaca Al-Fatihah."
          },
          {
            "title": "Takbir kedua",
            "detail": "Membaca shalawat kepada Nabi Muhammad."
          },
          {
            "title": "Takbir ketiga",
            "detail": "Membaca doa untuk jenazah: Allahummaghfir lahu warhamhu wa 'afihi wa'fu 'anhu."
          },
          {
            "title": "Takbir keempat",
            "detail": "Membaca doa: Allahumma la tahrimna ajrahu wa la taftinna ba'dahu waghfir lana wa lahu, lalu salam."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "jenazah-perempuan",
    "title": "Shalat Jenazah Perempuan",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي عَلَى هَذِهِ الْمَيِّتَةِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli 'ala hadzihil mayyitati arba'a takbiratin fardhal kifayati lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat atas jenazah perempuan ini empat takbir, fardhu kifayah, karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Berdiri menghadap kiblat",
            "detail": "Jenazah di depan, tanpa ruku dan sujud."
          },
          {
            "title": "Takbir pertama",
            "detail": "Niat di hati, lalu membaca Al-Fatihah."
          },
          {
            "title": "Takbir kedua",
            "detail": "Membaca shalawat kepada Nabi Muhammad."
          },
          {
            "title": "Takbir ketiga",
            "detail": "Membaca doa untuk jenazah: Allahummaghfir laha warhamha wa 'afiha wa'fu 'anha."
          },
          {
            "title": "Takbir keempat",
            "detail": "Membaca doa: Allahumma la tahrimna ajraha wa la taftinna ba'daha waghfir lana wa laha, lalu salam."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "tahiyatul-masjid",
    "title": "Shalat Tahiyatul Masjid",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ تَحِيَّةِ الْمَسْجِدِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnata tahiyyatal masjidi rak'ataini lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Tahiyatul Masjid dua rakaat karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Saat masuk masjid",
            "detail": "Sebelum duduk."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "qabliyah-subuh",
    "title": "Shalat Qabliyah Subuh",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الصُّبْحِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatash shubhi rak'ataini qabliyyatan lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Subuh dua rakaat sebelum Subuh karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Sebelum Subuh",
            "detail": "Sesudah masuk waktu Subuh."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "qabliyah-dzuhur",
    "title": "Shalat Qabliyah Dzuhur",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatazh zhuhri rak'ataini qabliyyatan lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Dzuhur dua rakaat sebelum Dzuhur karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Sebelum Dzuhur",
            "detail": "Sesudah masuk waktu Dzuhur."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "badiyah-dzuhur",
    "title": "Shalat Ba'diyah Dzuhur",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ بَعْدِيَّةً لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatazh zhuhri rak'ataini ba'diyyatan lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Dzuhur dua rakaat sesudah Dzuhur karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Sesudah Dzuhur",
            "detail": "Sesudah zikir shalat Dzuhur."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "qabliyah-ashar",
    "title": "Shalat Qabliyah Ashar",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الْعَصْرِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatal 'ashri rak'ataini qabliyyatan lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Ashar dua rakaat sebelum Ashar karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Sebelum Ashar",
            "detail": "Sesudah masuk waktu Ashar."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "badiyah-maghrib",
    "title": "Shalat Ba'diyah Maghrib",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الْمَغْرِبِ رَكْعَتَيْنِ بَعْدِيَّةً لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatal maghribi rak'ataini ba'diyyatan lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Maghrib dua rakaat sesudah Maghrib karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Sesudah Maghrib",
            "detail": "Sesudah zikir shalat Maghrib."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "qabliyah-isya",
    "title": "Shalat Qabliyah Isya",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الْعِشَاءِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatal 'isya'i rak'ataini qabliyyatan lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Isya dua rakaat sebelum Isya karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Sebelum Isya",
            "detail": "Sesudah masuk waktu Isya."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "badiyah-isya",
    "title": "Shalat Ba'diyah Isya",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الْعِشَاءِ رَكْعَتَيْنِ بَعْدِيَّةً لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatal 'isya'i rak'ataini ba'diyyatan lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Isya dua rakaat sesudah Isya karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Sesudah Isya",
            "detail": "Sesudah zikir shalat Isya."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "hajat",
    "title": "Shalat Hajat",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الْحَاجَةِ رَكْعَتَيْنِ أَدَاءً لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatal hajati rak'ataini adaa-an lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Hajat dua rakaat tunai karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Shalawat, lalu berdoa memohon keperluan sendiri dengan khusyuk."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "taubat",
    "title": "Shalat Taubat",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ التَّوْبَةِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatat taubati rak'ataini lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Taubat dua rakaat karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Istighfar berulang-ulang, menyesali dosa, bertekad tidak mengulanginya."
          }
        ]
      }
    ],
    "source": "NU Online"
  },
  {
    "id": "istikharah",
    "title": "Shalat Istikharah",
    "category": "Shalat Sunnah",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat",
            "arabic": "أُصَلِّي سُنَّةَ الِاسْتِخَارَةِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "latin": "Ushalli sunnatal istikharati rak'ataini lillaahi ta'aalaa.",
            "meaning": "Aku niat shalat sunnah Istikharah dua rakaat karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          },
          {
            "title": "Sesudah salam",
            "detail": "Membaca doa istikharah sambil menyebut keperluan yang dipertimbangkan."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "jamak-taqdim-zuhur-ashar",
    "title": "Shalat Jamak Taqdim (Zuhur dan Ashar)",
    "category": "Jamak & Qashar",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat Zuhur",
            "arabic": "أُصَلِّي فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ مَجْمُوعًا بِالْعَصْرِ جَمْعَ تَقْدِيمٍ لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhazh zhuhri arba'a raka'atin majmuu'an bil 'ashri jam'a taqdiimin lillaahi ta'aalaa.",
            "meaning": "Saya niat shalat fardhu Zuhur empat rakaat dikumpulkan dengan Ashar secara Jamak Taqdim karena Allah Ta'ala."
          },
          {
            "title": "Niat Ashar",
            "arabic": "أُصَلِّي فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ مَجْمُوعًا بِالظُّهْرِ جَمْعَ تَقْدِيمٍ لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhal 'ashri arba'a raka'atin majmuu'an bizh zhuhri jam'a taqdiimin lillaahi ta'aalaa.",
            "meaning": "Saya niat shalat fardhu Ashar empat rakaat dikumpulkan dengan Zuhur secara Jamak Taqdim karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Syarat Untuk",
            "detail": "musafir, perjalanan sekitar 80 sampai 90 km dan sudah keluar batas kota."
          },
          {
            "title": "Shalat Zuhur di waktunya",
            "detail": "Niatkan jamak di dalam hati ketika melaksanakan shalat pertama."
          },
          {
            "title": "Langsung shalat Ashar",
            "detail": "Setelah salam, segera kumandangkan iqamah untuk shalat berikutnya. Jangan diselingi jeda yang lama dan jangan membalik urutan shalat."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "jamak-takhir-zuhur-ashar",
    "title": "Shalat Jamak Takhir (Zuhur dan Ashar)",
    "category": "Jamak & Qashar",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat Zuhur",
            "arabic": "أُصَلِّي فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ مَجْمُوعًا بِالْعَصْرِ جَمْعَ تَأْخِيرٍ لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhazh zhuhri arba'a raka'atin majmuu'an bil 'ashri jam'a ta'khiirin lillaahi ta'aalaa.",
            "meaning": "Saya niat shalat fardhu Zuhur empat rakaat dikumpulkan dengan Ashar secara Jamak Takhir karena Allah Ta'ala."
          },
          {
            "title": "Niat Ashar",
            "arabic": "أُصَلِّي فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ مَجْمُوعًا بِالظُّهْرِ جَمْعَ تَأْخِيرٍ لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhal 'ashri arba'a raka'atin majmuu'an bizh zhuhri jam'a ta'khiirin lillaahi ta'aalaa.",
            "meaning": "Saya niat shalat fardhu Ashar empat rakaat dikumpulkan dengan Zuhur secara Jamak Takhir karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Syarat Untuk",
            "detail": "musafir, perjalanan sekitar 80 sampai 90 km dan sudah keluar batas kota."
          },
          {
            "title": "Niat mengakhirkan Zuhur",
            "detail": "Niatkan untuk mengakhirkan shalat Zuhur selagi masih berada dalam waktu Zuhur."
          },
          {
            "title": "Di waktu Ashar",
            "detail": "Laksanakan shalat Zuhur terlebih dahulu, kemudian langsung shalat Ashar tanpa jeda yang lama."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "jamak-taqdim-maghrib-isya",
    "title": "Shalat Jamak Taqdim (Maghrib dan Isya)",
    "category": "Jamak & Qashar",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat Maghrib",
            "arabic": "أُصَلِّي فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مَجْمُوعًا بِالْعِشَاءِ جَمْعَ تَقْدِيمٍ لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhazh maghribi tsalatsa raka'atin majmuu'an bil 'isya'i jam'a taqdiimin lillaahi ta'aalaa.",
            "meaning": "Saya niat shalat fardhu Maghrib tiga rakaat dikumpulkan dengan Isya secara Jamak Taqdim karena Allah Ta'ala."
          },
          {
            "title": "Niat Isya",
            "arabic": "أُصَلِّي فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ مَجْمُوعًا بِالْمَغْرِبِ جَمْعَ تَقْدِيمٍ لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhal 'isya'i arba'a raka'atin majmuu'an bizh maghribi jam'a taqdiimin lillaahi ta'aalaa.",
            "meaning": "Saya niat shalat fardhu Isya empat rakaat dikumpulkan dengan Maghrib secara Jamak Taqdim karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Syarat Untuk",
            "detail": "musafir, perjalanan sekitar 80 sampai 90 km dan sudah keluar batas kota."
          },
          {
            "title": "Shalat Maghrib di waktunya",
            "detail": "Niatkan jamak di dalam hati ketika melaksanakan shalat pertama."
          },
          {
            "title": "Langsung shalat Isya",
            "detail": "Setelah salam, segera kumandangkan iqamah untuk shalat berikutnya. Jangan diselingi jeda yang lama dan jangan membalik urutan shalat."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "jamak-takhir-maghrib-isya",
    "title": "Shalat Jamak Takhir (Maghrib dan Isya)",
    "category": "Jamak & Qashar",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat Maghrib",
            "arabic": "أُصَلِّي فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مَجْمُوعًا بِالْعِشَاءِ جَمْعَ تَأْخِيرٍ لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhazh maghribi tsalatsa raka'atin majmuu'an bil 'isya'i jam'a ta'khiirin lillaahi ta'aalaa.",
            "meaning": "Saya niat shalat fardhu Maghrib tiga rakaat dikumpulkan dengan Isya secara Jamak Takhir karena Allah Ta'ala."
          },
          {
            "title": "Niat Isya",
            "arabic": "أُصَلِّي فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ مَجْمُوعًا بِالْمَغْرِبِ جَمْعَ تَأْخِيرٍ لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhal 'isya'i arba'a raka'atin majmuu'an bizh maghribi jam'a ta'khiirin lillaahi ta'aalaa.",
            "meaning": "Saya niat shalat fardhu Isya empat rakaat dikumpulkan dengan Maghrib secara Jamak Takhir karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Syarat Untuk",
            "detail": "musafir, perjalanan sekitar 80 sampai 90 km dan sudah keluar batas kota."
          },
          {
            "title": "Niat mengakhirkan Maghrib",
            "detail": "Niatkan untuk mengakhirkan shalat Maghrib selagi masih berada dalam waktu Maghrib."
          },
          {
            "title": "Di waktu Isya",
            "detail": "Laksanakan shalat Maghrib terlebih dahulu, kemudian langsung shalat Isya tanpa jeda yang lama."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "qashar",
    "title": "Shalat Qashar",
    "category": "Jamak & Qashar",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat Qashar Zuhur",
            "arabic": "أُصَلِّي فَرْضَ الظُّهْرِ رَكْعَتَيْنِ قَصْرًا لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhazh zhuhri rak'ataini qashran lillaahi ta'aalaa.",
            "meaning": "Saya niat shalat fardhu Zuhur dua rakaat diqashar karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Syarat Untuk",
            "detail": "musafir, perjalanan sekitar 80 sampai 90 km dan sudah keluar batas kota."
          },
          {
            "title": "Yang diqashar",
            "detail": "Shalat Zuhur, Ashar, dan Isya masing-masing dilaksanakan sebanyak dua rakaat. Shalat Maghrib tetap tiga rakaat, sedangkan shalat Subuh tetap dua rakaat."
          },
          {
            "title": "Rakaat pertama",
            "detail": "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
          },
          {
            "title": "Rakaat kedua",
            "detail": "Berdiri, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Duduk tahiyat akhir, doa sebelum salam, lalu salam."
          }
        ]
      }
    ],
    "source": "Kemenag"
  },
  {
    "id": "jamak-qashar",
    "title": "Shalat Jamak Qashar",
    "category": "Jamak & Qashar",
    "sections": [
      {
        "title": "Niat",
        "readings": [
          {
            "title": "Niat Zuhur",
            "arabic": "أُصَلِّي فَرْضَ الظُّهْرِ رَكْعَتَيْنِ قَصْرًا مَجْمُوعًا بِالْعَصْرِ جَمْعَ تَقْدِيمٍ لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhazh zhuhri rak'ataini qashran majmuu'an bil 'ashri jam'a taqdiimin lillaahi ta'aalaa.",
            "meaning": "Saya niat shalat fardhu Zuhur dua rakaat diqashar dikumpulkan dengan Ashar secara Jamak Taqdim karena Allah Ta'ala."
          },
          {
            "title": "Niat Ashar",
            "arabic": "أُصَلِّي فَرْضَ الْعَصْرِ رَكْعَتَيْنِ قَصْرًا مَجْمُوعًا بِالظُّهْرِ جَمْعَ تَقْدِيمٍ لِلَّهِ تَعَالَى",
            "latin": "Ushalli fardhal 'ashri rak'ataini qashran majmuu'an bizh zhuhri jam'a taqdiimin lillaahi ta'aalaa.",
            "meaning": "Saya niat shalat fardhu Ashar dua rakaat diqashar dikumpulkan dengan Zuhur secara Jamak Taqdim karena Allah Ta'ala."
          }
        ]
      },
      {
        "title": "Tata Cara",
        "bullets": [
          {
            "title": "Syarat Untuk",
            "detail": "musafir, perjalanan sekitar 80 sampai 90 km dan sudah keluar batas kota."
          },
          {
            "title": "Taqdim",
            "detail": "Di waktu shalat pertama: shalat pertama diqashar, salam, langsung shalat kedua diqashar, tidak diselingi jeda lama."
          },
          {
            "title": "Takhir",
            "detail": "Niat mengakhirkan di waktu shalat pertama. Di waktu shalat kedua: shalat pertama diqashar, lalu langsung shalat kedua diqashar."
          },
          {
            "title": "Maghrib dan Isya",
            "detail": "Shalat Maghrib tetap tiga rakaat, sedangkan shalat Isya diqashar menjadi dua rakaat. Subuh tidak dijamak."
          }
        ]
      }
    ],
    "source": "Kemenag"
  }
];

export const BACAAN_SHALAT: PanduanReading[] =
  PANDUAN_GUIDES.find((guide) => guide.id === "bacaan-shalat")?.sections[0]
    .readings ?? [];

export function filterPanduan(query: string): PanduanGuide[] {
  const q = query.trim().toLowerCase();
  if (!q) return PANDUAN_GUIDES;
  return PANDUAN_GUIDES.filter(
    (guide) =>
      guide.title.toLowerCase().includes(q) ||
      guide.category.toLowerCase().includes(q),
  );
}
