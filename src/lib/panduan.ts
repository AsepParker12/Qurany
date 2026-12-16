// Data Panduan Shalat, singkat seperti acuan Yaff: Niat Arab
// latin arti, lalu Tata Cara poin bullet pendek. Wudhu: Niat
// Berwudhu, Langkah Berwudhu bernomor, Doa Setelah Berwudhu.
// Bacaan Shalat: bacaan tiap gerakan Arab latin arti.
// Sumber kecil di akhir halaman isi, misalnya "Sumber: Kemenag",
// tanpa link. Ayat Al-Qur'an tidak diketik ulang, cukup disebut
// nama surahnya. Bacaan umum mazhab Syafi'i di Indonesia,
// dicek ke Kemenag, MUI, dan NU Online.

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

function bacaan(
  title: string,
  arabic: string,
  latin: string,
  meaning: string,
): PanduanReading {
  return { title, arabic, latin, meaning };
}

export const BACAAN_SHALAT: PanduanReading[] = [
  bacaan(
    "Takbiratul ihram",
    "اللَّهُ أَكْبَرُ",
    "Allahu akbar.",
    "Allah Mahabesar.",
  ),
  bacaan(
    "Doa iftitah",
    "اللَّهُ أَكْبَرُ كَبِيرًا، وَالْحَمْدُ لِلَّهِ كَثِيرًا، وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلًا. إِنِّي وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ، إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ، لَا شَرِيكَ لَهُ، وَبِذَلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ",
    "Allahu akbar kabira, walhamdu lillahi katsira, wa subhanallahi bukratan wa ashila. Inni wajjahtu wajhiya lilladzi fatharas samawati wal ardha hanifan musliman wa ma ana minal musyrikin. Inna shalati wa nusuki wa mahyaya wa mamati lillahi rabbil 'alamin, la syarika lahu, wa bidzalika umirtu wa ana minal muslimin.",
    "Allah Mahabesar sebesar-besarnya, segala puji yang banyak bagi Allah, dan Mahasuci Allah pada waktu pagi dan petang. Aku hadapkan wajahku kepada Dzat yang menciptakan langit dan bumi, dengan lurus dan berserah diri, dan aku bukan termasuk orang-orang musyrik. Sesungguhnya shalatku, ibadahku, hidupku, dan matiku hanya untuk Allah, Tuhan semesta alam, tiada sekutu bagi-Nya. Dengan itulah aku diperintahkan, dan aku termasuk orang-orang yang berserah diri.",
  ),
  bacaan(
    "Ta'awudz",
    "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ",
    "A'udzu billahi minasy syaithanir rajim.",
    "Aku berlindung kepada Allah dari setan yang terkutuk.",
  ),
  {
    title: "Al-Fatihah dan surah pendek",
    meaning:
      "Al-Fatihah tiap rakaat. Surah pendek sesudahnya pada rakaat pertama dan kedua.",
  },
  bacaan(
    "Ruku",
    "سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ",
    "Subhana rabbiyal 'azhim wa bihamdih.",
    "Mahasuci Tuhanku yang Mahagung, dan dengan memuji-Nya.",
  ),
  bacaan(
    "Iktidal",
    "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ. رَبَّنَا وَلَكَ الْحَمْدُ، حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ",
    "Sami'allahu liman hamidah. Rabbana wa lakal hamd, hamdan katsiran thayyiban mubarakan fih.",
    "Allah mendengar orang yang memuji-Nya. Ya Tuhan kami, bagi-Mu segala puji, pujian yang banyak, baik, dan penuh berkah.",
  ),
  bacaan(
    "Sujud",
    "سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ",
    "Subhana rabbiyal a'la wa bihamdih.",
    "Mahasuci Tuhanku yang Mahatinggi, dan dengan memuji-Nya.",
  ),
  bacaan(
    "Duduk antara dua sujud",
    "رَبِّ اغْفِرْ لِي، وَارْحَمْنِي، وَاجْبُرْنِي، وَارْفَعْنِي، وَارْزُقْنِي، وَاهْدِنِي، وَعَافِنِي، وَاعْفُ عَنِّي",
    "Rabbighfir li, warhamni, wajburni, warfa'ni, warzuqni, wahdini, wa 'afini, wa'fu 'anni.",
    "Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupilah kekuranganku, angkatlah derajatku, berilah aku rezeki, tunjukilah aku, sehatkanlah aku, dan maafkanlah aku.",
  ),
  bacaan(
    "Tahiyat awal",
    "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ. اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",
    "At-tahiyyatul mubarakatush shalawatuth thayyibatu lillah. As-salamu 'alaika ayyuhan nabiyyu wa rahmatullahi wa barakatuh. As-salamu 'alaina wa 'ala 'ibadillahish shalihin. Asyhadu an la ilaha illallah, wa asyhadu anna Muhammadar rasulullah. Allahumma shalli 'ala Muhammad.",
    "Segala penghormatan, keberkahan, shalawat, dan kebaikan adalah milik Allah. Semoga keselamatan, rahmat Allah, dan berkah-Nya tercurah kepadamu wahai Nabi. Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh. Aku bersaksi tiada Tuhan selain Allah, dan aku bersaksi Muhammad adalah utusan Allah. Ya Allah, limpahkanlah shalawat kepada Muhammad.",
  ),
  bacaan(
    "Tahiyat akhir dan shalawat",
    "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ. اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
    "At-tahiyyatul mubarakatush shalawatuth thayyibatu lillah. As-salamu 'alaika ayyuhan nabiyyu wa rahmatullahi wa barakatuh. As-salamu 'alaina wa 'ala 'ibadillahish shalihin. Asyhadu an la ilaha illallah, wa asyhadu anna Muhammadar rasulullah. Allahumma shalli 'ala Muhammad wa 'ala ali Muhammad, kama shallaita 'ala Ibrahim wa 'ala ali Ibrahim, wa barik 'ala Muhammad wa 'ala ali Muhammad, kama barakta 'ala Ibrahim wa 'ala ali Ibrahim, fil 'alamina innaka hamidun majid.",
    "Segala penghormatan, keberkahan, shalawat, dan kebaikan adalah milik Allah. Semoga keselamatan, rahmat Allah, dan berkah-Nya tercurah kepadamu wahai Nabi. Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh. Aku bersaksi tiada Tuhan selain Allah, dan aku bersaksi Muhammad adalah utusan Allah. Ya Allah, limpahkanlah shalawat kepada Muhammad dan keluarga Muhammad sebagaimana Engkau limpahkan kepada Ibrahim dan keluarga Ibrahim. Berkahilah Muhammad dan keluarga Muhammad sebagaimana Engkau berkahi Ibrahim dan keluarga Ibrahim. Di seluruh alam, sesungguhnya Engkau Maha Terpuji lagi Mahamulia.",
  ),
  bacaan(
    "Doa sebelum salam",
    "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ",
    "Allahumma inni a'udzu bika min 'adzabi jahannam, wa min 'adzabil qabri, wa min fitnatil mahya wal mamat, wa min syarri fitnatil masihid dajjal.",
    "Ya Allah, aku berlindung kepada-Mu dari azab Jahanam, dari azab kubur, dari fitnah kehidupan dan kematian, dan dari keburukan fitnah Al-Masih Ad-Dajjal.",
  ),
  bacaan(
    "Salam",
    "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
    "As-salamu 'alaikum wa rahmatullah.",
    "Semoga keselamatan dan rahmat Allah tercurah kepada kalian.",
  ),
];

const DOA_QUNUT = bacaan(
  "Doa Qunut",
  "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، وَلَا يَعِزُّ مَنْ عَادَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ، فَلَكَ الْحَمْدُ عَلَى مَا قَضَيْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ",
  "Allahummahdini fiman hadait, wa 'afini fiman 'afait, wa tawallani fiman tawallait, wa barik li fima a'thait, wa qini syarra ma qadhait, fa innaka taqdhi wa la yuqdha 'alaik, wa innahu la yadzillu man walait, wa la ya'izzu man 'adait, tabarakta rabbana wa ta'alait, fa lakal hamdu 'ala ma qadhait, astaghfiruka wa atubu ilaik.",
  "Ya Allah, berilah aku petunjuk bersama orang-orang yang Engkau beri petunjuk, berilah aku keselamatan bersama orang-orang yang Engkau beri keselamatan, uruslah aku bersama orang-orang yang Engkau urus, berkahilah bagiku apa yang Engkau berikan, dan lindungilah aku dari keburukan apa yang Engkau tetapkan. Sesungguhnya Engkaulah yang menetapkan dan tidak ada yang dapat menetapkan atas-Mu. Sesungguhnya tidak akan hina orang yang Engkau bela, dan tidak akan mulia orang yang Engkau musuhi. Mahaberkah Engkau wahai Tuhan kami, dan Mahatinggi Engkau. Maka bagi-Mu segala puji atas apa yang Engkau tetapkan. Aku memohon ampun kepada-Mu dan bertaubat kepada-Mu.",
);

function niat(arabic: string, latin: string, meaning: string): PanduanSection {
  return { title: "Niat", readings: [{ title: "Niat", arabic, latin, meaning }] };
}

const NAMA_RAKAAT = ["pertama", "kedua", "ketiga", "keempat"];

// Tata cara singkat per rakaat, 3 sampai 6 poin bullet.
function tataCara(
  rakaat: number,
  opsi: { qunut?: boolean; dzikir?: boolean } = {},
): PanduanStep[] {
  const poin: PanduanStep[] = [];
  for (let r = 1; r <= rakaat; r += 1) {
    const akhir = r === rakaat;
    let detail =
      r === 1
        ? "Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi."
        : `Berdiri, Al-Fatihah${r <= 2 ? " dan surah pendek" : " saja"}, ruku, iktidal${opsi.qunut && akhir ? " lalu doa qunut" : ""}, sujud, duduk antara dua sujud, sujud lagi.`;
    if (r === 2 && rakaat > 2) detail += " Duduk tahiyat awal, lalu berdiri lagi.";
    if (akhir) detail += " Duduk tahiyat akhir, doa sebelum salam, lalu salam.";
    poin.push({ title: `Rakaat ${NAMA_RAKAAT[r - 1]}`, detail });
  }
  if (opsi.dzikir) {
    poin.push({
      title: "Sesudah salam",
      detail: "Istighfar, dzikir, dan doa.",
    });
  }
  return poin;
}

function guide(
  id: string,
  title: string,
  category: string,
  sections: PanduanSection[],
  source = "Kemenag",
): PanduanGuide {
  return { id, title, category, sections, source };
}

function fardhu(
  id: string,
  title: string,
  rakaat: number,
  niatSection: PanduanSection,
  qunut = false,
): PanduanGuide {
  return guide(id, title, "Shalat Fardhu", [
    niatSection,
    { title: "Tata Cara", bullets: tataCara(rakaat, { qunut, dzikir: true }) },
    ...(qunut ? [{ title: "Doa Qunut Subuh", readings: [DOA_QUNUT] }] : []),
  ]);
}

function sunnah(
  id: string,
  title: string,
  niatSection: PanduanSection,
  bullets: PanduanStep[] = tataCara(2),
  source = "Kemenag",
): PanduanGuide {
  return guide(
    id,
    title,
    "Shalat Sunnah",
    [niatSection, { title: "Tata Cara", bullets }],
    source,
  );
}

function jenazah(perempuan: boolean): PanduanGuide {
  const ha = perempuan;
  return guide(
    ha ? "jenazah-perempuan" : "jenazah-laki-laki",
    ha ? "Shalat Jenazah Perempuan" : "Shalat Jenazah Laki-laki",
    "Shalat Sunnah",
    [
      niat(
        ha
          ? "أُصَلِّي عَلَى هَذِهِ الْمَيِّتَةِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ لِلَّهِ تَعَالَى"
          : "أُصَلِّي عَلَى هَذَا الْمَيِّتِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ لِلَّهِ تَعَالَى",
        ha
          ? "Ushalli 'ala hadzihil mayyitati arba'a takbiratin fardhal kifayati lillaahi ta'aalaa."
          : "Ushalli 'ala hadzal mayyiti arba'a takbiratin fardhal kifayati lillaahi ta'aalaa.",
        ha
          ? "Aku niat shalat atas jenazah perempuan ini empat takbir, fardhu kifayah, karena Allah Ta'ala."
          : "Aku niat shalat atas jenazah laki-laki ini empat takbir, fardhu kifayah, karena Allah Ta'ala.",
      ),
      {
        title: "Tata Cara",
        bullets: [
          {
            title: "Berdiri menghadap kiblat",
            detail: "Jenazah di depan, tanpa ruku dan sujud.",
          },
          { title: "Takbir pertama", detail: "Niat di hati, lalu membaca Al-Fatihah." },
          { title: "Takbir kedua", detail: "Membaca shalawat kepada Nabi Muhammad." },
          {
            title: "Takbir ketiga",
            detail: ha
              ? "Membaca doa untuk jenazah: Allahummaghfir laha warhamha wa 'afiha wa'fu 'anha."
              : "Membaca doa untuk jenazah: Allahummaghfir lahu warhamhu wa 'afihi wa'fu 'anhu.",
          },
          {
            title: "Takbir keempat",
            detail: ha
              ? "Membaca doa: Allahumma la tahrimna ajraha wa la taftinna ba'daha waghfir lana wa laha, lalu salam."
              : "Membaca doa: Allahumma la tahrimna ajrahu wa la taftinna ba'dahu waghfir lana wa lahu, lalu salam.",
          },
        ],
      },
    ],
  );
}

const BACAAN_TAKBIR_ID = bacaan(
  "Bacaan di antara takbir",
  "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ",
  "Subhanallah, walhamdulillah, wa la ilaha illallah, wallahu akbar.",
  "Mahasuci Allah, segala puji bagi Allah, tiada Tuhan selain Allah, Allah Mahabesar.",
);

function idul(adha: boolean): PanduanGuide {
  const nama = adha ? "Idul Adha" : "Idul Fitri";
  return guide(
    adha ? "idul-adha" : "idul-fitri",
    `Shalat ${nama}`,
    "Shalat Sunnah",
    [
      niat(
        adha
          ? "أُصَلِّي سُنَّةً لِعِيدِ الْأَضْحَى رَكْعَتَيْنِ لِلَّهِ تَعَالَى"
          : "أُصَلِّي سُنَّةً لِعِيدِ الْفِطْرِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
        adha
          ? "Ushalli sunnatan li'idil adha rak'ataini lillaahi ta'aalaa."
          : "Ushalli sunnatan li'idil fithri rak'ataini lillaahi ta'aalaa.",
        `Aku niat shalat sunnah ${nama} dua rakaat karena Allah Ta'ala.`,
      ),
      {
        title: "Bacaan di antara takbir",
        readings: [BACAAN_TAKBIR_ID],
      },
      {
        title: "Tata Cara",
        bullets: [
          {
            title: "Rakaat pertama",
            detail:
              "Takbiratul ihram, doa iftitah, takbir tambahan tujuh kali diselingi bacaan di antara takbir, Al-Fatihah dan surah pendek dengan suara keras, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi.",
          },
          {
            title: "Rakaat kedua",
            detail:
              "Berdiri, takbir tambahan lima kali diselingi bacaan di antara takbir, Al-Fatihah dan surah pendek dengan suara keras, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi.",
          },
          {
            title: "Tahiyat akhir dan salam",
            detail: "Duduk tahiyat akhir, doa sebelum salam, lalu salam.",
          },
          { title: "Khutbah", detail: "Sesudah shalat mendengarkan dua khutbah." },
        ],
      },
    ],
    "MUI",
  );
}

function gerhana(bulan: boolean): PanduanGuide {
  const nama = bulan ? "Gerhana Bulan (Khusuf)" : "Gerhana Matahari (Kusuf)";
  const rakaatGerhana = (r: number): PanduanStep => ({
    title: `Rakaat ${NAMA_RAKAAT[r - 1]}`,
    detail:
      (r === 1 ? "Takbiratul ihram, doa iftitah, " : "Berdiri, ") +
      `Al-Fatihah dan surah panjang${bulan ? " dengan suara keras" : " dengan suara pelan"}, ruku panjang, iktidal, Al-Fatihah dan surah lebih singkat, ruku kedua, iktidal, sujud, duduk antara dua sujud, sujud lagi.`,
  });
  return sunnah(
    bulan ? "gerhana-bulan" : "gerhana-matahari",
    `Shalat ${nama}`,
    niat(
      bulan
        ? "أُصَلِّي سُنَّةَ الْخُسُوفِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى"
        : "أُصَلِّي سُنَّةَ الْكُسُوفِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      bulan
        ? "Ushalli sunnatal khusufi rak'ataini lillaahi ta'aalaa."
        : "Ushalli sunnatal kusufi rak'ataini lillaahi ta'aalaa.",
      bulan
        ? "Aku niat shalat sunnah gerhana bulan dua rakaat karena Allah Ta'ala."
        : "Aku niat shalat sunnah gerhana matahari dua rakaat karena Allah Ta'ala.",
    ),
    [
      rakaatGerhana(1),
      rakaatGerhana(2),
      {
        title: "Tahiyat akhir dan salam",
        detail: "Duduk tahiyat akhir, doa sebelum salam, lalu salam.",
      },
      {
        title: "Sesudah shalat",
        detail: "Khutbah, memperbanyak doa, istighfar, dan sedekah.",
      },
    ],
  );
}

type NamaShalat = { nama: string; arabic: string; latin: string; rakaat: number };
const ZUHUR: NamaShalat = { nama: "Zuhur", arabic: "الظُّهْرِ", latin: "zhuhri", rakaat: 4 };
const ASHAR: NamaShalat = { nama: "Ashar", arabic: "الْعَصْرِ", latin: "'ashri", rakaat: 4 };
const MAGHRIB: NamaShalat = { nama: "Maghrib", arabic: "الْمَغْرِبِ", latin: "maghribi", rakaat: 3 };
const ISYA: NamaShalat = { nama: "Isya", arabic: "الْعِشَاءِ", latin: "'isya'i", rakaat: 4 };

function awalan(latin: string) {
  return latin.startsWith("'") ? "l " : "zh ";
}

function niatJamak(
  shalat: NamaShalat,
  pasangan: NamaShalat,
  taqdim: boolean,
  qashar = false,
): PanduanReading {
  const rakaatArab = qashar
    ? "رَكْعَتَيْنِ قَصْرًا"
    : shalat.rakaat === 3
      ? "ثَلَاثَ رَكَعَاتٍ"
      : "أَرْبَعَ رَكَعَاتٍ";
  const rakaatLatin = qashar
    ? "rak'ataini qashran"
    : shalat.rakaat === 3
      ? "tsalatsa raka'atin"
      : "arba'a raka'atin";
  const rakaatArti = qashar
    ? "dua rakaat diqashar"
    : shalat.rakaat === 3
      ? "tiga rakaat"
      : "empat rakaat";
  return bacaan(
    `Niat ${shalat.nama}`,
    `أُصَلِّي فَرْضَ ${shalat.arabic} ${rakaatArab} مَجْمُوعًا بِ${pasangan.arabic} جَمْعَ ${taqdim ? "تَقْدِيمٍ" : "تَأْخِيرٍ"} لِلَّهِ تَعَالَى`,
    `Ushalli fardha${awalan(shalat.latin)}${shalat.latin} ${rakaatLatin} majmuu'an bi${awalan(pasangan.latin)}${pasangan.latin} jam'a ${taqdim ? "taqdiimin" : "ta'khiirin"} lillaahi ta'aalaa.`,
    `Saya niat shalat fardhu ${shalat.nama} ${rakaatArti} dikumpulkan dengan ${pasangan.nama} secara Jamak ${taqdim ? "Taqdim" : "Takhir"} karena Allah Ta'ala.`,
  );
}

const SYARAT_SAFAR =
  "Untuk musafir, perjalanan sekitar 80 sampai 90 km dan sudah keluar batas kota.";

function jamak(
  id: string,
  title: string,
  taqdim: boolean,
  pertama: NamaShalat,
  kedua: NamaShalat,
): PanduanGuide {
  return guide(id, title, "Jamak & Qashar", [
    {
      title: "Niat",
      readings: [niatJamak(pertama, kedua, taqdim), niatJamak(kedua, pertama, taqdim)],
    },
    {
      title: "Tata Cara",
      bullets: taqdim
        ? [
            { title: "Syarat", detail: SYARAT_SAFAR },
            {
              title: `Shalat ${pertama.nama} di waktunya`,
              detail: `Niat jamak di hati pada shalat pertama.`,
            },
            {
              title: `Langsung shalat ${kedua.nama}`,
              detail: "Sesudah salam langsung iqamah, tidak diselingi jeda lama, urutan tidak dibalik.",
            },
          ]
        : [
            { title: "Syarat", detail: SYARAT_SAFAR },
            {
              title: `Niat mengakhirkan ${pertama.nama}`,
              detail: `Diniatkan selagi masih di waktu ${pertama.nama}.`,
            },
            {
              title: `Di waktu ${kedua.nama}`,
              detail: `Shalat ${pertama.nama} dulu, lalu langsung ${kedua.nama}, tidak diselingi jeda lama.`,
            },
          ],
    },
  ]);
}

export const PANDUAN_GUIDES: PanduanGuide[] = [
  guide("wudhu", "Panduan Wudhu", "Dasar & Wudhu", [
    {
      title: "Niat Berwudhu",
      readings: [
        bacaan(
          "Niat Berwudhu",
          "نَوَيْتُ الْوُضُوءَ لِرَفْعِ الْحَدَثِ الْأَصْغَرِ فَرْضًا لِلَّهِ تَعَالَى",
          "Nawaitul wudhuu'a li raf'il hadatsil ashghari fardhan lillaahi ta'aalaa.",
          "Saya niat berwudhu untuk menghilangkan hadas kecil sebagai suatu kewajiban karena Allah Ta'ala.",
        ),
      ],
    },
    {
      title: "Langkah Berwudhu",
      steps: [
        { title: "Mencuci kedua telapak tangan", detail: "3 kali" },
        { title: "Berkumur", detail: "3 kali" },
        { title: "Membersihkan hidung", detail: "3 kali" },
        { title: "Membasuh wajah", detail: "3 kali, sambil niat di hati" },
        {
          title: "Membasuh tangan sampai siku",
          detail: "Kanan lalu kiri, masing-masing 3 kali",
        },
        { title: "Mengusap sebagian kepala", detail: "1 kali" },
        { title: "Membersihkan kedua telinga", detail: "1 kali" },
        {
          title: "Membasuh kedua kaki sampai mata kaki",
          detail: "Kanan lalu kiri, masing-masing 3 kali",
        },
      ],
    },
    {
      title: "Doa Setelah Berwudhu",
      readings: [
        bacaan(
          "Doa Setelah Berwudhu",
          "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ. اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ، وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ",
          "Asyhadu an la ilaha illallahu wahdahu la syarika lahu, wa asyhadu anna Muhammadan 'abduhu wa rasuluh. Allahummaj'alni minat tawwabin, waj'alni minal mutathahhirin.",
          "Aku bersaksi tiada Tuhan selain Allah yang Maha Esa, tiada sekutu bagi-Nya, dan aku bersaksi Muhammad adalah hamba dan utusan-Nya. Ya Allah, jadikanlah aku termasuk orang-orang yang bertaubat dan orang-orang yang suci.",
        ),
      ],
    },
  ]),
  guide(
    "bacaan-shalat",
    "Bacaan Shalat",
    "Dasar & Wudhu",
    [
      {
        title: "Gerakan dan Bacaan",
        readings: BACAAN_SHALAT,
        numberedReadings: true,
      },
    ],
    "SantriOnline",
  ),
  fardhu(
    "subuh",
    "Shalat Subuh",
    2,
    niat(
      "أُصَلِّي فَرْضَ الصُّبْحِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhash shubhi rak'ataini mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
      "Aku niat shalat fardhu Subuh dua rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
    true,
  ),
  fardhu(
    "dzuhur",
    "Shalat Dzuhur",
    4,
    niat(
      "أُصَلِّي فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhazh zhuhri arba'a raka'atin mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
      "Aku niat shalat fardhu Dzuhur empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
  ),
  fardhu(
    "ashar",
    "Shalat Ashar",
    4,
    niat(
      "أُصَلِّي فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhal 'ashri arba'a raka'atin mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
      "Aku niat shalat fardhu Ashar empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
  ),
  fardhu(
    "maghrib",
    "Shalat Maghrib",
    3,
    niat(
      "أُصَلِّي فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhal maghribi tsalatsa raka'atin mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
      "Aku niat shalat fardhu Maghrib tiga rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
  ),
  fardhu(
    "isya",
    "Shalat Isya",
    4,
    niat(
      "أُصَلِّي فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhal 'isya'i arba'a raka'atin mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
      "Aku niat shalat fardhu Isya empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
  ),
  guide("jumat", "Shalat Jum'at", "Shalat Fardhu", [
    niat(
      "أُصَلِّي فَرْضَ الْجُمُعَةِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhal jum'ati rak'ataini mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
      "Aku niat shalat fardhu Jumat dua rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
    {
      title: "Tata Cara",
      bullets: [
        { title: "Tahiyatul masjid", detail: "Dua rakaat saat masuk masjid, sebelum duduk." },
        { title: "Khutbah", detail: "Dengarkan dua khutbah dengan tenang." },
        ...tataCara(2, { dzikir: true }),
      ],
    },
  ]),
];

PANDUAN_GUIDES.push(
  sunnah(
    "dhuha",
    "Shalat Dhuha",
    niat(
      "أُصَلِّي سُنَّةَ الضُّحَى رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnatadh dhuha rak'ataini lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Dhuha dua rakaat karena Allah Ta'ala.",
    ),
    [
      {
        title: "Jumlah rakaat",
        detail:
          "Minimal 2 rakaat, boleh 4, 6, 8, sampai 12 rakaat. Salam tiap 2 rakaat, niat diulang tiap dua rakaat.",
      },
      ...tataCara(2),
      {
        title: "Sesudah salam",
        detail: "Berdoa memohon rezeki yang halal dan berkah.",
      },
    ],
  ),
  sunnah(
    "tahajud",
    "Shalat Tahajud",
    niat(
      "أُصَلِّي سُنَّةَ التَّهَجُّدِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnatat tahajjudi rak'ataini lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Tahajud dua rakaat karena Allah Ta'ala.",
    ),
    [
      { title: "Tidur dulu", detail: "Dikerjakan malam sesudah tidur, lalu berwudhu." },
      ...tataCara(2),
      {
        title: "Sesudah salam",
        detail: "Boleh diulang dua rakaat salam, ditutup Witir, lalu berdoa.",
      },
    ],
  ),
  guide(
    "tarawih",
    "Shalat Tarawih",
    "Shalat Sunnah",
    [
      {
        title: "Niat",
        readings: [
          bacaan(
            "Niat dua rakaat",
            "أُصَلِّي سُنَّةَ التَّرَاوِيحِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "Ushalli sunnatat tarawihi rak'ataini lillaahi ta'aalaa.",
            "Aku niat shalat sunnah Tarawih dua rakaat karena Allah Ta'ala.",
          ),
          bacaan(
            "Niat empat rakaat",
            "أُصَلِّي سُنَّةَ التَّرَاوِيحِ أَرْبَعَ رَكَعَاتٍ لِلَّهِ تَعَالَى",
            "Ushalli sunnatat tarawihi arba'a raka'atin lillaahi ta'aalaa.",
            "Aku niat shalat sunnah Tarawih empat rakaat karena Allah Ta'ala.",
          ),
        ],
      },
      {
        title: "Tata Cara",
        bullets: [
          { title: "Sesudah Isya", detail: "Malam bulan Ramadhan." },
          {
            title: "Salam tiap 2 rakaat",
            detail:
              "Niat dua rakaat, rakaat pertama dan kedua seperti shalat sunnah biasa, tahiyat akhir, lalu salam. Ulangi sampai selesai.",
          },
          {
            title: "Salam tiap 4 rakaat",
            detail:
              "Niat empat rakaat, rakaat pertama sampai keempat seperti shalat empat rakaat, tahiyat awal di rakaat kedua, tahiyat akhir di rakaat keempat, lalu salam. Ulangi sampai selesai.",
          },
          {
            title: "Jumlah rakaat",
            detail: "Umumnya 8 atau 20 rakaat, ditutup Witir.",
          },
        ],
      },
    ],
    "MUI",
  ),
  guide(
    "witir",
    "Shalat Witir",
    "Shalat Sunnah",
    [
      {
        title: "Niat",
        readings: [
          bacaan(
            "Niat dua rakaat",
            "أُصَلِّي سُنَّةً مِنَ الْوِتْرِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
            "Ushalli sunnatan minal witri rak'ataini lillaahi ta'aalaa.",
            "Aku niat shalat sunnah Witir dua rakaat karena Allah Ta'ala.",
          ),
          bacaan(
            "Niat satu rakaat",
            "أُصَلِّي سُنَّةَ الْوِتْرِ رَكْعَةً لِلَّهِ تَعَالَى",
            "Ushalli sunnatal witri rak'atan lillaahi ta'aalaa.",
            "Aku niat shalat sunnah Witir satu rakaat karena Allah Ta'ala.",
          ),
        ],
      },
      {
        title: "Tata Cara",
        bullets: [
          {
            title: "Pilihan 1 rakaat",
            detail:
              "Langsung niat satu rakaat. Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal lalu doa qunut, sujud, duduk antara dua sujud, sujud lagi, tahiyat akhir, salam.",
          },
          {
            title: "Pilihan 3 rakaat, dua dulu",
            detail:
              "Niat dua rakaat, kerjakan dua rakaat seperti shalat sunnah biasa, tahiyat akhir, lalu salam.",
          },
          {
            title: "Lalu 1 rakaat",
            detail:
              "Berdiri lagi dengan niat satu rakaat. Takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal lalu doa qunut, sujud, duduk antara dua sujud, sujud lagi, tahiyat akhir, salam.",
          },
          {
            title: "Sesudah salam",
            detail: "Membaca Subhanal malikil quddus tiga kali.",
          },
        ],
      },
    ],
    "MUI",
  ),
  idul(false),
  idul(true),
  gerhana(false),
  gerhana(true),
  jenazah(false),
  jenazah(true),
  sunnah(
    "tahiyatul-masjid",
    "Shalat Tahiyatul Masjid",
    niat(
      "أُصَلِّي سُنَّةَ تَحِيَّةِ الْمَسْجِدِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnata tahiyyatal masjidi rak'ataini lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Tahiyatul Masjid dua rakaat karena Allah Ta'ala.",
    ),
    [
      { title: "Saat masuk masjid", detail: "Sebelum duduk." },
      ...tataCara(2),
    ],
  ),
  sunnah(
    "qabliyah-subuh",
    "Shalat Qabliyah Subuh",
    niat(
      "أُصَلِّي سُنَّةَ الصُّبْحِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
      "Ushalli sunnatash shubhi rak'ataini qabliyyatan lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Subuh dua rakaat sebelum Subuh karena Allah Ta'ala.",
    ),
    [{ title: "Sebelum Subuh", detail: "Sesudah masuk waktu Subuh." }, ...tataCara(2)],
  ),
  sunnah(
    "qabliyah-dzuhur",
    "Shalat Qabliyah Dzuhur",
    niat(
      "أُصَلِّي سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
      "Ushalli sunnatazh zhuhri rak'ataini qabliyyatan lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Dzuhur dua rakaat sebelum Dzuhur karena Allah Ta'ala.",
    ),
    [{ title: "Sebelum Dzuhur", detail: "Sesudah masuk waktu Dzuhur." }, ...tataCara(2)],
  ),
  sunnah(
    "badiyah-dzuhur",
    "Shalat Ba'diyah Dzuhur",
    niat(
      "أُصَلِّي سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ بَعْدِيَّةً لِلَّهِ تَعَالَى",
      "Ushalli sunnatazh zhuhri rak'ataini ba'diyyatan lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Dzuhur dua rakaat sesudah Dzuhur karena Allah Ta'ala.",
    ),
    [{ title: "Sesudah Dzuhur", detail: "Sesudah dzikir shalat Dzuhur." }, ...tataCara(2)],
  ),
  sunnah(
    "qabliyah-ashar",
    "Shalat Qabliyah Ashar",
    niat(
      "أُصَلِّي سُنَّةَ الْعَصْرِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
      "Ushalli sunnatal 'ashri rak'ataini qabliyyatan lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Ashar dua rakaat sebelum Ashar karena Allah Ta'ala.",
    ),
    [{ title: "Sebelum Ashar", detail: "Sesudah masuk waktu Ashar." }, ...tataCara(2)],
  ),
  sunnah(
    "badiyah-maghrib",
    "Shalat Ba'diyah Maghrib",
    niat(
      "أُصَلِّي سُنَّةَ الْمَغْرِبِ رَكْعَتَيْنِ بَعْدِيَّةً لِلَّهِ تَعَالَى",
      "Ushalli sunnatal maghribi rak'ataini ba'diyyatan lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Maghrib dua rakaat sesudah Maghrib karena Allah Ta'ala.",
    ),
    [{ title: "Sesudah Maghrib", detail: "Sesudah dzikir shalat Maghrib." }, ...tataCara(2)],
  ),
  sunnah(
    "qabliyah-isya",
    "Shalat Qabliyah Isya",
    niat(
      "أُصَلِّي سُنَّةَ الْعِشَاءِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
      "Ushalli sunnatal 'isya'i rak'ataini qabliyyatan lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Isya dua rakaat sebelum Isya karena Allah Ta'ala.",
    ),
    [{ title: "Sebelum Isya", detail: "Sesudah masuk waktu Isya." }, ...tataCara(2)],
  ),
  sunnah(
    "badiyah-isya",
    "Shalat Ba'diyah Isya",
    niat(
      "أُصَلِّي سُنَّةَ الْعِشَاءِ رَكْعَتَيْنِ بَعْدِيَّةً لِلَّهِ تَعَالَى",
      "Ushalli sunnatal 'isya'i rak'ataini ba'diyyatan lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Isya dua rakaat sesudah Isya karena Allah Ta'ala.",
    ),
    [{ title: "Sesudah Isya", detail: "Sesudah dzikir shalat Isya." }, ...tataCara(2)],
  ),
  sunnah(
    "hajat",
    "Shalat Hajat",
    niat(
      "أُصَلِّي سُنَّةَ الْحَاجَةِ رَكْعَتَيْنِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli sunnatal hajati rak'ataini adaa-an lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Hajat dua rakaat tunai karena Allah Ta'ala.",
    ),
    [
      ...tataCara(2),
      {
        title: "Sesudah salam",
        detail: "Shalawat, lalu berdoa memohon keperluan sendiri dengan khusyuk.",
      },
    ],
  ),
  sunnah(
    "taubat",
    "Shalat Taubat",
    niat(
      "أُصَلِّي سُنَّةَ التَّوْبَةِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnatat taubati rak'ataini lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Taubat dua rakaat karena Allah Ta'ala.",
    ),
    [
      ...tataCara(2),
      {
        title: "Sesudah salam",
        detail: "Istighfar berulang-ulang, menyesali dosa, bertekad tidak mengulanginya.",
      },
    ],
    "NU Online",
  ),
  sunnah(
    "istikharah",
    "Shalat Istikharah",
    niat(
      "أُصَلِّي سُنَّةَ الِاسْتِخَارَةِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnatal istikharati rak'ataini lillaahi ta'aalaa.",
      "Aku niat shalat sunnah Istikharah dua rakaat karena Allah Ta'ala.",
    ),
    [
      ...tataCara(2),
      {
        title: "Sesudah salam",
        detail: "Membaca doa istikharah sambil menyebut keperluan yang dipertimbangkan.",
      },
    ],
    "HR. Bukhari",
  ),
  jamak("jamak-taqdim-zuhur-ashar", "Shalat Jamak Taqdim (Zuhur dan Ashar)", true, ZUHUR, ASHAR),
  jamak("jamak-takhir-zuhur-ashar", "Shalat Jamak Takhir (Zuhur dan Ashar)", false, ZUHUR, ASHAR),
  jamak("jamak-taqdim-maghrib-isya", "Shalat Jamak Taqdim (Maghrib dan Isya)", true, MAGHRIB, ISYA),
  jamak("jamak-takhir-maghrib-isya", "Shalat Jamak Takhir (Maghrib dan Isya)", false, MAGHRIB, ISYA),
  guide("qashar", "Shalat Qashar", "Jamak & Qashar", [
    {
      title: "Niat",
      readings: [
        bacaan(
          "Niat Qashar Zuhur",
          "أُصَلِّي فَرْضَ الظُّهْرِ رَكْعَتَيْنِ قَصْرًا لِلَّهِ تَعَالَى",
          "Ushalli fardhazh zhuhri rak'ataini qashran lillaahi ta'aalaa.",
          "Saya niat shalat fardhu Zuhur dua rakaat diqashar karena Allah Ta'ala.",
        ),
      ],
    },
    {
      title: "Tata Cara",
      bullets: [
        { title: "Syarat", detail: SYARAT_SAFAR },
        {
          title: "Yang diqashar",
          detail: "Zuhur, Ashar, dan Isya jadi dua rakaat. Maghrib tetap tiga rakaat, Subuh tetap dua rakaat.",
        },
        ...tataCara(2),
      ],
    },
  ]),
  guide("jamak-qashar", "Shalat Jamak Qashar", "Jamak & Qashar", [
    {
      title: "Niat",
      readings: [niatJamak(ZUHUR, ASHAR, true, true), niatJamak(ASHAR, ZUHUR, true, true)],
    },
    {
      title: "Tata Cara",
      bullets: [
        { title: "Syarat", detail: SYARAT_SAFAR },
        {
          title: "Taqdim",
          detail:
            "Di waktu shalat pertama: shalat pertama diqashar, salam, langsung shalat kedua diqashar, tidak diselingi jeda lama.",
        },
        {
          title: "Takhir",
          detail:
            "Niat mengakhirkan di waktu shalat pertama. Di waktu shalat kedua: shalat pertama diqashar, lalu langsung shalat kedua diqashar.",
        },
        {
          title: "Maghrib dan Isya",
          detail: "Maghrib tetap tiga rakaat, Isya diqashar jadi dua rakaat. Subuh tidak dijamak.",
        },
      ],
    },
  ]),
);

export function filterPanduan(query: string): PanduanGuide[] {
  const q = query.trim().toLowerCase();
  if (!q) return PANDUAN_GUIDES;
  return PANDUAN_GUIDES.filter(
    (guide) =>
      guide.title.toLowerCase().includes(q) ||
      guide.category.toLowerCase().includes(q),
  );
}
