// Data Panduan Shalat. Bacaan umum mazhab Syafi'i di Indonesia,
// dicek ke Kemenag, MUI, dan rujukan bacaan shalat yang dicantumkan
// di tiap halaman. Niat tempatnya di hati, lafal Arab di sini untuk
// membantu menghadirkannya. Ayat Al-Qur'an tidak diketik ulang di
// sini, cukup disebut nama surahnya, teksnya ada di menu Al-Qur'an.

export type PanduanReading = {
  title: string;
  arabic?: string;
  latin?: string;
  meaning?: string;
  note?: string;
};

export type PanduanGuide = {
  id: string;
  title: string;
  category: string;
  rakaat: string;
  waktu: string;
  niat?: PanduanReading;
  steps: string[];
  readings?: PanduanReading[];
  closing: string;
  sources: string[];
};

export const PANDUAN_CATEGORIES = [
  "Dasar & Wudhu",
  "Shalat Fardhu",
  "Shalat Sunnah",
  "Jamak & Qashar",
] as const;

const SUMBER_BACAAN =
  "Bacaan umum mazhab Syafi'i di Indonesia, dicek ke Masjid Bukit Palma (masjidbukitpalma.or.id/belajar-islam/sholat) dan SantriOnline (app.santrionline.com).";
const SUMBER_NIAT =
  "Lafal niat umum di Indonesia, dicek ke rujukan niat shalat lima waktu dan rawatib (jadwalsholatindonesia.com/niat-sholat, islamictracker.com).";
const SUMBER_KEMENAG_WUDHU =
  "Kementerian Agama RI, Cara Wudhu Lengkap dengan Niat, Doa, dan Sunahnya (kemenag.go.id/islam/cara-wudhu-lengkap-dengan-niat-doa-dan-sunahnya-tY9ZR).";
const SUMBER_KEMENAG_HAJAT =
  "Kementerian Agama RI, Cara Shalat Hajat Lengkap dengan Niat dan Doanya (kemenag.go.id/islam/cara-shalat-hajat-lengkap-dengan-niat-dan-doanya-f4HUj).";
const SUMBER_MUI_ID =
  "Majelis Ulama Indonesia, Panduan Lengkap Shalat Idul Fitri (mui.or.id).";
const SUMBER_GERHANA =
  "Tata cara shalat gerhana dari Kemenag sebagaimana dirangkum Gramedia (gramedia.com) dan Fathul Qarib.";
const SUMBER_JENAZAH =
  "Rukun dan bacaan shalat jenazah menurut NU Online, dirangkum ngajia.com dan islamkamil.com.";
const SUMBER_JAMAK =
  "Syarat jamak dan qashar mazhab Syafi'i, dicek ke MuslimKita (muslimkita.id) dan SantriOnline (app.santrionline.com).";
const SUMBER_TAUBAT =
  "Shalat taubat dua rakaat lalu istighfar, lafal niat menurut NU Online, dirangkum quizbylogic.com.";

// Bacaan tiap gerakan, dipakai halaman Bacaan Shalat. Halaman
// shalat lain merujuk ke sini supaya teksnya tidak dobel.
export const BACAAN_SHALAT: PanduanReading[] = [
  {
    title: "Takbiratul ihram",
    arabic: "اللَّهُ أَكْبَرُ",
    latin: "Allahu akbar.",
    meaning: "Allah Mahabesar.",
    note: "Diucapkan sambil mengangkat kedua tangan sejajar bahu atau telinga, niat shalat dihadirkan di hati bersamaan dengan takbir ini.",
  },
  {
    title: "Doa iftitah",
    arabic:
      "اللَّهُ أَكْبَرُ كَبِيرًا، وَالْحَمْدُ لِلَّهِ كَثِيرًا، وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلًا. إِنِّي وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ، إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ، لَا شَرِيكَ لَهُ، وَبِذَلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ",
    latin:
      "Allahu akbar kabira, walhamdu lillahi katsira, wa subhanallahi bukratan wa ashila. Inni wajjahtu wajhiya lilladzi fatharas samawati wal ardha hanifan musliman wa ma ana minal musyrikin. Inna shalati wa nusuki wa mahyaya wa mamati lillahi rabbil 'alamin, la syarika lahu, wa bidzalika umirtu wa ana minal muslimin.",
    meaning:
      "Allah Mahabesar sebesar-besarnya, segala puji yang banyak bagi Allah, dan Mahasuci Allah pada waktu pagi dan petang. Aku hadapkan wajahku kepada Dzat yang menciptakan langit dan bumi, dengan lurus dan berserah diri, dan aku bukan termasuk orang-orang musyrik. Sesungguhnya shalatku, ibadahku, hidupku, dan matiku hanya untuk Allah, Tuhan semesta alam, tiada sekutu bagi-Nya. Dengan itulah aku diperintahkan, dan aku termasuk orang-orang yang berserah diri.",
    note: "Dibaca pelan sesudah takbiratul ihram, hanya pada rakaat pertama.",
  },
  {
    title: "Al-Fatihah dan surah pendek",
    note: "Sesudah iftitah membaca ta'awudz lalu surah Al-Fatihah pada tiap rakaat. Pada rakaat pertama dan kedua dianjurkan melanjutkan dengan surah pendek atau ayat Al-Qur'an, misalnya Al-Ikhlas, Al-Falaq, atau An-Nas. Teks ayatnya dibaca dari menu Al-Qur'an, tidak diketik ulang di sini.",
  },
  {
    title: "Ruku",
    arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
    latin: "Subhana rabbiyal 'azhim.",
    meaning: "Mahasuci Tuhanku yang Mahagung.",
    note: "Dibaca tiga kali sambil membungkuk, punggung rata, kedua tangan memegang lutut.",
  },
  {
    title: "Iktidal",
    arabic: "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ. رَبَّنَا وَلَكَ الْحَمْدُ",
    latin: "Sami'allahu liman hamidah. Rabbana wa lakal hamd.",
    meaning:
      "Allah mendengar orang yang memuji-Nya. Ya Tuhan kami, bagi-Mu segala puji.",
    note: "Kalimat pertama dibaca saat bangkit dari ruku, kalimat kedua sesudah berdiri tegak.",
  },
  {
    title: "Sujud",
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    latin: "Subhana rabbiyal a'la.",
    meaning: "Mahasuci Tuhanku yang Mahatinggi.",
    note: "Dibaca tiga kali. Dahi dan hidung, kedua telapak tangan, kedua lutut, dan ujung jari kaki menyentuh lantai.",
  },
  {
    title: "Duduk antara dua sujud",
    arabic:
      "رَبِّ اغْفِرْ لِي، وَارْحَمْنِي، وَاجْبُرْنِي، وَارْفَعْنِي، وَارْزُقْنِي، وَاهْدِنِي، وَعَافِنِي، وَاعْفُ عَنِّي",
    latin:
      "Rabbighfir li, warhamni, wajburni, warfa'ni, warzuqni, wahdini, wa 'afini, wa'fu 'anni.",
    meaning:
      "Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupilah kekuranganku, angkatlah derajatku, berilah aku rezeki, tunjukilah aku, sehatkanlah aku, dan maafkanlah aku.",
  },
  {
    title: "Tahiyat awal",
    arabic:
      "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ. اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",
    latin:
      "At-tahiyyatul mubarakatush shalawatuth thayyibatu lillah. As-salamu 'alaika ayyuhan nabiyyu wa rahmatullahi wa barakatuh. As-salamu 'alaina wa 'ala 'ibadillahish shalihin. Asyhadu an la ilaha illallah, wa asyhadu anna Muhammadar rasulullah. Allahumma shalli 'ala Muhammad.",
    meaning:
      "Segala penghormatan, keberkahan, shalawat, dan kebaikan adalah milik Allah. Semoga keselamatan, rahmat Allah, dan berkah-Nya tercurah kepadamu wahai Nabi. Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh. Aku bersaksi tiada Tuhan selain Allah, dan aku bersaksi Muhammad adalah utusan Allah. Ya Allah, limpahkanlah shalawat kepada Muhammad.",
    note: "Dibaca pada duduk rakaat kedua shalat tiga atau empat rakaat, lalu berdiri ke rakaat berikutnya.",
  },
  {
    title: "Tahiyat akhir dan shalawat",
    arabic:
      "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ. اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
    latin:
      "At-tahiyyatul mubarakatush shalawatuth thayyibatu lillah. As-salamu 'alaika ayyuhan nabiyyu wa rahmatullahi wa barakatuh. As-salamu 'alaina wa 'ala 'ibadillahish shalihin. Asyhadu an la ilaha illallah, wa asyhadu anna Muhammadar rasulullah. Allahumma shalli 'ala Muhammad wa 'ala ali Muhammad, kama shallaita 'ala Ibrahim wa 'ala ali Ibrahim, wa barik 'ala Muhammad wa 'ala ali Muhammad, kama barakta 'ala Ibrahim wa 'ala ali Ibrahim, fil 'alamina innaka hamidun majid.",
    meaning:
      "Segala penghormatan, keberkahan, shalawat, dan kebaikan adalah milik Allah. Semoga keselamatan, rahmat Allah, dan berkah-Nya tercurah kepadamu wahai Nabi. Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh. Aku bersaksi tiada Tuhan selain Allah, dan aku bersaksi Muhammad adalah utusan Allah. Ya Allah, limpahkanlah shalawat kepada Muhammad dan keluarga Muhammad sebagaimana Engkau limpahkan kepada Ibrahim dan keluarga Ibrahim. Berkahilah Muhammad dan keluarga Muhammad sebagaimana Engkau berkahi Ibrahim dan keluarga Ibrahim. Di seluruh alam, sesungguhnya Engkau Maha Terpuji lagi Mahamulia.",
  },
  {
    title: "Doa sebelum salam",
    arabic:
      "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ",
    latin:
      "Allahumma inni a'udzu bika min 'adzabi jahannam, wa min 'adzabil qabri, wa min fitnatil mahya wal mamat, wa min syarri fitnatil masihid dajjal.",
    meaning:
      "Ya Allah, aku berlindung kepada-Mu dari azab Jahanam, dari azab kubur, dari fitnah kehidupan dan kematian, dan dari keburukan fitnah Al-Masih Ad-Dajjal.",
    note: "Dibaca sesudah tahiyat akhir dan shalawat, sebelum salam.",
  },
  {
    title: "Salam",
    arabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
    latin: "As-salamu 'alaikum wa rahmatullah.",
    meaning: "Semoga keselamatan dan rahmat Allah tercurah kepada kalian.",
    note: "Dibaca sambil menoleh ke kanan, lalu sekali lagi sambil menoleh ke kiri.",
  },
];

const DOA_QUNUT: PanduanReading = {
  title: "Doa qunut Subuh",
  arabic:
    "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، وَلَا يَعِزُّ مَنْ عَادَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ، فَلَكَ الْحَمْدُ عَلَى مَا قَضَيْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ",
  latin:
    "Allahummahdini fiman hadait, wa 'afini fiman 'afait, wa tawallani fiman tawallait, wa barik li fima a'thait, wa qini syarra ma qadhait, fa innaka taqdhi wa la yuqdha 'alaik, wa innahu la yadzillu man walait, wa la ya'izzu man 'adait, tabarakta rabbana wa ta'alait, fa lakal hamdu 'ala ma qadhait, astaghfiruka wa atubu ilaik.",
  meaning:
    "Ya Allah, berilah aku petunjuk bersama orang-orang yang Engkau beri petunjuk, berilah aku keselamatan bersama orang-orang yang Engkau beri keselamatan, uruslah aku bersama orang-orang yang Engkau urus, berkahilah bagiku apa yang Engkau berikan, dan lindungilah aku dari keburukan apa yang Engkau tetapkan. Sesungguhnya Engkaulah yang menetapkan dan tidak ada yang dapat menetapkan atas-Mu. Sesungguhnya tidak akan hina orang yang Engkau bela, dan tidak akan mulia orang yang Engkau musuhi. Mahaberkah Engkau wahai Tuhan kami, dan Mahatinggi Engkau. Maka bagi-Mu segala puji atas apa yang Engkau tetapkan. Aku memohon ampun kepada-Mu dan bertaubat kepada-Mu.",
  note: "Bagi yang mengamalkan qunut Subuh, umum dalam mazhab Syafi'i, dibaca saat iktidal rakaat kedua sambil mengangkat kedua tangan.",
};

function niatFardhu(
  arabic: string,
  latin: string,
  arti: string,
): PanduanReading {
  return { title: "Niat", arabic, latin, meaning: arti };
}

function niatSunnah(
  arabic: string,
  latin: string,
  arti: string,
): PanduanReading {
  return { title: "Niat", arabic, latin, meaning: arti };
}

// Langkah shalat biasa per rakaat. Bacaan tiap gerakan ada di
// halaman Bacaan Shalat.
function langkahBiasa(
  rakaat: number,
  opsi: { surah?: string; qunut?: boolean; suara?: string } = {},
): string[] {
  const langkah: string[] = [];
  for (let r = 1; r <= rakaat; r += 1) {
    const akhir = r === rakaat;
    const awal =
      r === 1
        ? "Berdiri menghadap kiblat, niat di hati, takbiratul ihram, lalu doa iftitah."
        : `Berdiri ke rakaat ${r} sambil bertakbir.`;
    const bacaan =
      r <= 2
        ? `Baca Al-Fatihah${opsi.surah ? `, lalu ${opsi.surah}` : ", lalu surah pendek"}${opsi.suara ? ` ${opsi.suara}` : ""}.`
        : "Baca Al-Fatihah saja, tanpa surah pendek.";
    langkah.push(
      `Rakaat ${r}: ${awal} ${bacaan} Ruku, iktidal${opsi.qunut && akhir ? ", lalu doa qunut bagi yang mengamalkan" : ""}, sujud, duduk antara dua sujud, sujud lagi.`,
    );
    if (r === 2 && rakaat > 2) {
      langkah.push("Duduk tahiyat awal, lalu berdiri ke rakaat berikutnya.");
    }
  }
  langkah.push(
    "Duduk tahiyat akhir dan shalawat, doa sebelum salam, lalu salam ke kanan dan ke kiri.",
  );
  return langkah;
}

const PENUTUP_BIASA =
  "Sesudah salam, berdzikir dan berdoa dengan tenang. Bacaan tiap gerakan ada di halaman Bacaan Shalat.";

function fardhu(
  id: string,
  title: string,
  rakaat: number,
  waktu: string,
  niat: PanduanReading,
  opsi: { surah?: string; qunut?: boolean; suara?: string } = {},
  readings?: PanduanReading[],
): PanduanGuide {
  return {
    id,
    title,
    category: "Shalat Fardhu",
    rakaat: `${rakaat} rakaat`,
    waktu,
    niat,
    steps: langkahBiasa(rakaat, opsi),
    readings,
    closing: PENUTUP_BIASA,
    sources: [SUMBER_NIAT, SUMBER_BACAAN],
  };
}

function sunnahDua(
  id: string,
  title: string,
  waktu: string,
  niat: PanduanReading,
  opsi: {
    rakaat?: string;
    steps?: string[];
    readings?: PanduanReading[];
    closing?: string;
    sources?: string[];
    surah?: string;
  } = {},
): PanduanGuide {
  return {
    id,
    title,
    category: "Shalat Sunnah",
    rakaat: opsi.rakaat ?? "2 rakaat",
    waktu,
    niat,
    steps: opsi.steps ?? langkahBiasa(2, { surah: opsi.surah }),
    readings: opsi.readings,
    closing: opsi.closing ?? PENUTUP_BIASA,
    sources: opsi.sources ?? [SUMBER_NIAT, SUMBER_BACAAN],
  };
}

function rawatib(
  id: string,
  title: string,
  waktu: string,
  arabic: string,
  latin: string,
  arti: string,
  rakaat = "2 rakaat",
): PanduanGuide {
  return sunnahDua(id, title, waktu, niatSunnah(arabic, latin, arti), {
    rakaat,
  });
}

function jenazah(perempuan: boolean): PanduanGuide {
  const ganti = perempuan ? "ha" : "hu";
  return {
    id: perempuan ? "jenazah-perempuan" : "jenazah-laki-laki",
    title: perempuan
      ? "Shalat Jenazah Perempuan"
      : "Shalat Jenazah Laki-laki",
    category: "Shalat Sunnah",
    rakaat: "4 takbir, tanpa ruku dan sujud",
    waktu: "Sesudah jenazah dimandikan dan dikafani, sebelum dimakamkan.",
    niat: niatFardhu(
      perempuan
        ? "أُصَلِّي عَلَى هَذِهِ الْمَيِّتَةِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ لِلَّهِ تَعَالَى"
        : "أُصَلِّي عَلَى هَذَا الْمَيِّتِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ لِلَّهِ تَعَالَى",
      perempuan
        ? "Ushalli 'ala hadzihil mayyitati arba'a takbiratin fardhal kifayati lillahi ta'ala."
        : "Ushalli 'ala hadzal mayyiti arba'a takbiratin fardhal kifayati lillahi ta'ala.",
      perempuan
        ? "Aku niat shalat atas jenazah perempuan ini empat takbir, fardhu kifayah, karena Allah Ta'ala."
        : "Aku niat shalat atas jenazah laki-laki ini empat takbir, fardhu kifayah, karena Allah Ta'ala.",
    ),
    steps: [
      "Berdiri menghadap kiblat, jenazah di depan. Seluruh shalat dikerjakan sambil berdiri, tanpa ruku, sujud, dan duduk tahiyat.",
      "Takbir pertama (takbiratul ihram) sambil niat di hati, lalu membaca surah Al-Fatihah.",
      "Takbir kedua, lalu membaca shalawat kepada Nabi Muhammad.",
      "Takbir ketiga, lalu membaca doa untuk jenazah.",
      "Takbir keempat, lalu membaca doa penutup.",
      "Salam ke kanan dan ke kiri.",
    ],
    readings: [
      {
        title: "Sesudah takbir kedua: shalawat",
        arabic:
          "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
        latin:
          "Allahumma shalli 'ala Muhammad wa 'ala ali Muhammad, kama shallaita 'ala Ibrahim wa 'ala ali Ibrahim, wa barik 'ala Muhammad wa 'ala ali Muhammad, kama barakta 'ala Ibrahim wa 'ala ali Ibrahim, fil 'alamina innaka hamidun majid.",
        meaning:
          "Ya Allah, limpahkanlah shalawat kepada Muhammad dan keluarga Muhammad sebagaimana Engkau limpahkan kepada Ibrahim dan keluarga Ibrahim. Berkahilah Muhammad dan keluarga Muhammad sebagaimana Engkau berkahi Ibrahim dan keluarga Ibrahim. Di seluruh alam, sesungguhnya Engkau Maha Terpuji lagi Mahamulia.",
      },
      {
        title: "Sesudah takbir ketiga: doa untuk jenazah",
        arabic: perempuan
          ? "اللَّهُمَّ اغْفِرْ لَهَا وَارْحَمْهَا وَعَافِهَا وَاعْفُ عَنْهَا"
          : "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ",
        latin: `Allahummaghfir la${ganti} warham${ganti} wa 'afi${ganti} wa'fu 'an${ganti}.`,
        meaning:
          "Ya Allah, ampunilah dia, rahmatilah dia, sejahterakanlah dia, dan maafkanlah dia.",
      },
      {
        title: "Sesudah takbir keempat: doa penutup",
        arabic: perempuan
          ? "اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهَا وَلَا تَفْتِنَّا بَعْدَهَا وَاغْفِرْ لَنَا وَلَهَا"
          : "اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهُ وَلَا تَفْتِنَّا بَعْدَهُ وَاغْفِرْ لَنَا وَلَهُ",
        latin: `Allahumma la tahrimna ajra${ganti} wa la taftinna ba'da${ganti} waghfir lana wa la${ganti}.`,
        meaning:
          "Ya Allah, janganlah Engkau halangi kami dari pahalanya, janganlah Engkau timpakan fitnah kepada kami sepeninggalnya, dan ampunilah kami serta dia.",
      },
    ],
    closing:
      "Sesudah salam, jenazah diberangkatkan ke pemakaman. Shalat jenazah hukumnya fardhu kifayah.",
    sources: [SUMBER_JENAZAH],
  };
}

function idul(adha: boolean): PanduanGuide {
  const nama = adha ? "Idul Adha" : "Idul Fitri";
  return {
    id: adha ? "idul-adha" : "idul-fitri",
    title: `Shalat ${nama}`,
    category: "Shalat Sunnah",
    rakaat: "2 rakaat",
    waktu: adha
      ? "Pagi 10 Dzulhijjah, sesudah matahari naik sampai sebelum Dzuhur."
      : "Pagi 1 Syawal, sesudah matahari naik sampai sebelum Dzuhur.",
    niat: niatSunnah(
      adha
        ? "أُصَلِّي سُنَّةً لِعِيدِ الْأَضْحَى رَكْعَتَيْنِ لِلَّهِ تَعَالَى"
        : "أُصَلِّي سُنَّةً لِعِيدِ الْفِطْرِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      adha
        ? "Ushalli sunnatan li'idil adha rak'ataini lillahi ta'ala."
        : "Ushalli sunnatan li'idil fithri rak'ataini lillahi ta'ala.",
      `Aku niat shalat sunnah ${nama} dua rakaat karena Allah Ta'ala.`,
    ),
    steps: [
      "Tanpa adzan dan iqamah. Berdiri menghadap kiblat, niat di hati, takbiratul ihram, lalu doa iftitah.",
      "Rakaat pertama: takbir tambahan tujuh kali selain takbiratul ihram, tangan diangkat tiap takbir. Di antara dua takbir membaca dzikir pelan.",
      "Baca Al-Fatihah lalu surah pendek, misalnya Al-A'la, dengan suara keras. Ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi.",
      "Rakaat kedua: berdiri sambil bertakbir, lalu takbir tambahan lima kali selain takbir bangkit berdiri, dengan dzikir yang sama di antaranya.",
      "Baca Al-Fatihah lalu surah pendek, misalnya Al-Ghasyiyah, dengan suara keras. Ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi.",
      "Duduk tahiyat akhir dan shalawat, doa sebelum salam, lalu salam ke kanan dan ke kiri.",
      "Sesudah shalat, dengarkan dua khutbah.",
    ],
    readings: [
      {
        title: "Dzikir di antara takbir tambahan",
        arabic:
          "سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ",
        latin:
          "Subhanallah, walhamdu lillah, wa la ilaha illallah, wallahu akbar.",
        meaning:
          "Mahasuci Allah, segala puji bagi Allah, tiada Tuhan selain Allah, dan Allah Mahabesar.",
      },
    ],
    closing: adha
      ? "Sesudah khutbah, yang berkurban menyembelih hewan kurbannya."
      : "Zakat fitrah dibayar sebelum shalat Idul Fitri.",
    sources: [SUMBER_MUI_ID, SUMBER_BACAAN],
  };
}

function gerhana(bulan: boolean): PanduanGuide {
  const nama = bulan ? "Gerhana Bulan (Khusuf)" : "Gerhana Matahari (Kusuf)";
  const rakaatGerhana = (r: number) =>
    `Rakaat ${r}: ${r === 1 ? "niat di hati, takbiratul ihram, doa iftitah, lalu" : "berdiri sambil bertakbir, lalu"} baca Al-Fatihah dan surah yang panjang${bulan ? " dengan suara keras" : " dengan suara pelan"}. Ruku yang panjang, iktidal, lalu berdiri lagi membaca Al-Fatihah dan surah yang lebih singkat dari sebelumnya. Ruku kedua yang lebih singkat, iktidal, sujud, duduk antara dua sujud, sujud lagi.`;
  return {
    id: bulan ? "gerhana-bulan" : "gerhana-matahari",
    title: `Shalat ${nama}`,
    category: "Shalat Sunnah",
    rakaat: "2 rakaat, 2 ruku tiap rakaat",
    waktu: bulan
      ? "Saat gerhana bulan terlihat sampai gerhana berakhir."
      : "Saat gerhana matahari terlihat sampai gerhana berakhir.",
    niat: niatSunnah(
      bulan
        ? "أُصَلِّي سُنَّةَ الْخُسُوفِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى"
        : "أُصَلِّي سُنَّةَ الْكُسُوفِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      bulan
        ? "Ushalli sunnatal khusufi rak'ataini lillahi ta'ala."
        : "Ushalli sunnatal kusufi rak'ataini lillahi ta'ala.",
      bulan
        ? "Aku niat shalat sunnah gerhana bulan dua rakaat karena Allah Ta'ala."
        : "Aku niat shalat sunnah gerhana matahari dua rakaat karena Allah Ta'ala.",
    ),
    steps: [
      rakaatGerhana(1),
      rakaatGerhana(2),
      "Duduk tahiyat akhir dan shalawat, doa sebelum salam, lalu salam ke kanan dan ke kiri.",
      "Sesudah shalat dianjurkan khutbah, lalu memperbanyak doa, dzikir, dan sedekah.",
    ],
    closing:
      "Tiap rakaat ada dua kali berdiri membaca Al-Fatihah dan dua kali ruku, jadi seluruhnya empat Al-Fatihah dan empat ruku. Bacaan tiap gerakan ada di halaman Bacaan Shalat.",
    sources: [SUMBER_GERHANA, SUMBER_BACAAN],
  };
}

const SYARAT_SAFAR =
  "Keringanan ini untuk musafir: perjalanan yang dibolehkan, jaraknya mencapai ukuran safar, sekitar 80 sampai 90 km menurut perhitungan ulama, sudah keluar dari batas kampung atau kota tempat tinggal, dan tidak berniat menetap empat hari penuh di tujuan. Bila ragu, tanyakan ustadz setempat.";

function jamak(
  id: string,
  title: string,
  taqdim: boolean,
  maghribIsya: boolean,
): PanduanGuide {
  const pertama = maghribIsya ? "Maghrib" : "Zuhur";
  const kedua = maghribIsya ? "Isya" : "Ashar";
  const rakaatPertama = maghribIsya ? "tiga rakaat" : "empat rakaat, atau dua rakaat bila diqashar";
  const rakaatKedua = "empat rakaat, atau dua rakaat bila diqashar";
  return {
    id,
    title,
    category: "Jamak & Qashar",
    rakaat: `${pertama} dan ${kedua} dalam satu waktu`,
    waktu: taqdim
      ? `Di waktu ${pertama}, ${kedua} dikerjakan lebih awal.`
      : `Di waktu ${kedua}, ${pertama} diakhirkan.`,
    steps: taqdim
      ? [
          SYARAT_SAFAR,
          `Masuk waktu ${pertama}, shalat ${pertama} ${rakaatPertama} lebih dulu. Niat jamak dihadirkan di dalam hati pada shalat pertama ini, paling lambat sebelum salam.`,
          `Sesudah salam langsung iqamah lalu shalat ${kedua} ${rakaatKedua}. Urutannya tidak boleh dibalik dan tidak diselingi jeda lama di antara keduanya.`,
          "Perjalanan masih berlangsung saat shalat kedua dimulai.",
        ]
      : [
          SYARAT_SAFAR,
          `Selagi masih di waktu ${pertama}, niatkan di dalam hati bahwa ${pertama} diakhirkan untuk dijamak dengan ${kedua}. Niat ini harus ada sebelum waktu ${pertama} habis.`,
          `Sesudah masuk waktu ${kedua}, shalat ${pertama} ${rakaatPertama} lebih dulu, lalu langsung shalat ${kedua} ${rakaatKedua} tanpa diselingi lama.`,
          "Perjalanan masih berlangsung sampai kedua shalat selesai.",
        ],
    closing:
      "Jamak hanya untuk pasangan Zuhur dengan Ashar dan Maghrib dengan Isya. Subuh tidak dijamak. Bacaan tiap gerakan ada di halaman Bacaan Shalat.",
    sources: [SUMBER_JAMAK],
  };
}

export const PANDUAN_GUIDES: PanduanGuide[] = [
  {
    id: "wudhu",
    title: "Panduan Wudhu",
    category: "Dasar & Wudhu",
    rakaat: "Bersuci sebelum shalat",
    waktu: "Sebelum shalat, dan tiap batal wudhu.",
    niat: {
      title: "Niat wudhu",
      arabic: "نَوَيْتُ فَرْضَ الْوُضُوءِ لِلَّهِ تَعَالَى",
      latin: "Nawaytu fardhal wudhu'i lillahi ta'ala.",
      meaning: "Aku niat wudhu fardhu karena Allah Ta'ala.",
      note: "Niat dipasang di dalam hati berbarengan dengan membasuh wajah.",
    },
    steps: [
      "Baca basmalah, lalu basuh kedua tangan sampai pergelangan.",
      "Berkumur tiga kali.",
      "Menghirup air ke dalam hidung lalu mengeluarkannya, tiga kali.",
      "Basuh wajah tiga kali, dari tempat tumbuh rambut sampai dagu dan dari telinga ke telinga, sambil memasang niat wudhu di hati.",
      "Basuh tangan kanan sampai siku tiga kali, lalu tangan kiri sampai siku tiga kali.",
      "Usap sebagian kepala dengan air, lalu usap kedua telinga.",
      "Basuh kaki kanan sampai mata kaki tiga kali, lalu kaki kiri sampai mata kaki tiga kali.",
      "Semua urut berurutan dari wajah sampai kaki, tidak boleh dibalik.",
      "Sesudah selesai membaca doa sesudah wudhu.",
    ],
    readings: [
      {
        title: "Doa sesudah wudhu",
        arabic:
          "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ. اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ، وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ. سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ",
        latin:
          "Asyhadu an la ilaha illallahu wahdahu la syarika lahu, wa asyhadu anna Muhammadan 'abduhu wa rasuluh. Allahummaj'alni minat tawwabin, waj'alni minal mutathahhirin. Subhanakallahumma wa bihamdika, asyhadu an la ilaha illa anta, astaghfiruka wa atubu ilaik.",
        meaning:
          "Aku bersaksi tiada Tuhan selain Allah yang Maha Esa, tiada sekutu bagi-Nya, dan aku bersaksi Muhammad adalah hamba dan utusan-Nya. Ya Allah, jadikanlah aku termasuk orang-orang yang bertaubat dan orang-orang yang suci. Mahasuci Engkau ya Allah dan segala puji bagi-Mu, aku bersaksi tiada Tuhan selain Engkau, aku memohon ampun dan bertaubat kepada-Mu.",
      },
    ],
    closing:
      "Wajib wudhu ada enam: niat, membasuh wajah, membasuh kedua tangan sampai siku, mengusap sebagian kepala, membasuh kedua kaki sampai mata kaki, dan tertib berurutan.",
    sources: [SUMBER_KEMENAG_WUDHU],
  },
  {
    id: "bacaan-shalat",
    title: "Bacaan Shalat",
    category: "Dasar & Wudhu",
    rakaat: "Bacaan tiap gerakan",
    waktu: "Dipakai di semua shalat.",
    steps: [
      "Berdiri menghadap kiblat, niat di hati, takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek.",
      "Ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi. Itu satu rakaat.",
      "Shalat tiga atau empat rakaat duduk tahiyat awal sesudah rakaat kedua.",
      "Rakaat terakhir duduk tahiyat akhir dan shalawat, doa sebelum salam, lalu salam ke kanan dan ke kiri.",
    ],
    readings: BACAAN_SHALAT,
    closing:
      "Al-Fatihah dibaca pada tiap rakaat. Surah pendek sesudahnya pada rakaat pertama dan kedua, teks ayatnya ada di menu Al-Qur'an.",
    sources: [SUMBER_BACAAN],
  },
  fardhu(
    "subuh",
    "Shalat Subuh",
    2,
    "Dari fajar sampai matahari terbit. Bacaan dikeraskan.",
    niatFardhu(
      "أُصَلِّي فَرْضَ الصُّبْحِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhash shubhi rak'ataini mustaqbilal qiblati adaa-an lillahi ta'ala.",
      "Aku niat shalat fardhu Subuh dua rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
    { qunut: true, suara: "dengan suara keras" },
    [DOA_QUNUT],
  ),
  fardhu(
    "dzuhur",
    "Shalat Dzuhur",
    4,
    "Sesudah matahari tergelincir sampai masuk Ashar. Bacaan dipelankan.",
    niatFardhu(
      "أُصَلِّي فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhazh zhuhri arba'a raka'atin mustaqbilal qiblati adaa-an lillahi ta'ala.",
      "Aku niat shalat fardhu Dzuhur empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
    { suara: "dengan suara pelan" },
  ),
  fardhu(
    "ashar",
    "Shalat Ashar",
    4,
    "Dari akhir waktu Dzuhur sampai matahari terbenam. Bacaan dipelankan.",
    niatFardhu(
      "أُصَلِّي فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhal 'ashri arba'a raka'atin mustaqbilal qiblati adaa-an lillahi ta'ala.",
      "Aku niat shalat fardhu Ashar empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
    { suara: "dengan suara pelan" },
  ),
  fardhu(
    "maghrib",
    "Shalat Maghrib",
    3,
    "Sesudah matahari terbenam sampai masuk Isya. Dua rakaat pertama bacaan dikeraskan.",
    niatFardhu(
      "أُصَلِّي فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhal maghribi tsalatsa raka'atin mustaqbilal qiblati adaa-an lillahi ta'ala.",
      "Aku niat shalat fardhu Maghrib tiga rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
    { suara: "dengan suara keras" },
  ),
  fardhu(
    "isya",
    "Shalat Isya",
    4,
    "Sesudah mega merah hilang sampai fajar. Dua rakaat pertama bacaan dikeraskan.",
    niatFardhu(
      "أُصَلِّي فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhal 'isya'i arba'a raka'atin mustaqbilal qiblati adaa-an lillahi ta'ala.",
      "Aku niat shalat fardhu Isya empat rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
    { suara: "dengan suara keras" },
  ),
  {
    id: "jumat",
    title: "Shalat Jum'at",
    category: "Shalat Fardhu",
    rakaat: "2 rakaat",
    waktu: "Waktu Dzuhur pada hari Jumat, berjamaah di masjid.",
    niat: niatFardhu(
      "أُصَلِّي فَرْضَ الْجُمُعَةِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli fardhal jum'ati rak'ataini mustaqbilal qiblati adaa-an lillahi ta'ala.",
      "Aku niat shalat fardhu Jumat dua rakaat menghadap kiblat, tunai, karena Allah Ta'ala.",
    ),
    steps: [
      "Datang ke masjid, shalat tahiyatul masjid dua rakaat bila belum duduk.",
      "Dengarkan dua khutbah dengan tenang, tidak berbicara selama khutbah.",
      "Sesudah khutbah, iqamah, lalu shalat Jumat dua rakaat berjamaah mengikuti imam. Bacaan imam dikeraskan.",
      ...langkahBiasa(2, { suara: "dengan suara keras oleh imam" }),
    ],
    closing:
      "Shalat Jumat menggantikan Dzuhur bagi yang wajib Jumat. Bacaan tiap gerakan ada di halaman Bacaan Shalat.",
    sources: [SUMBER_NIAT, SUMBER_BACAAN],
  },
  sunnahDua(
    "dhuha",
    "Shalat Dhuha",
    "Pagi sesudah matahari naik sampai sebelum Dzuhur.",
    niatSunnah(
      "أُصَلِّي سُنَّةَ الضُّحَى رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnatadh dhuha rak'ataini lillahi ta'ala.",
      "Aku niat shalat sunnah Dhuha dua rakaat karena Allah Ta'ala.",
    ),
    {
      rakaat: "2 rakaat, boleh ditambah tiap 2 rakaat",
      surah: "surah Asy-Syams pada rakaat pertama dan Adh-Dhuha pada rakaat kedua, atau surah lain yang hafal",
    },
  ),
  sunnahDua(
    "tahajud",
    "Shalat Tahajud",
    "Malam sesudah tidur, sesudah Isya sampai sebelum Subuh. Sepertiga malam terakhir lebih utama.",
    niatSunnah(
      "أُصَلِّي سُنَّةَ التَّهَجُّدِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnatat tahajjudi rak'ataini lillahi ta'ala.",
      "Aku niat shalat sunnah Tahajud dua rakaat karena Allah Ta'ala.",
    ),
    {
      rakaat: "2 rakaat salam, boleh diulang",
      closing:
        "Tahajud dikerjakan sesudah tidur malam walau sebentar. Ditutup dengan shalat Witir. Bacaan tiap gerakan ada di halaman Bacaan Shalat.",
    },
  ),
  sunnahDua(
    "tarawih",
    "Shalat Tarawih",
    "Malam bulan Ramadhan, sesudah Isya sampai sebelum Subuh.",
    niatSunnah(
      "أُصَلِّي سُنَّةَ التَّرَاوِيحِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnatat tarawihi rak'ataini lillahi ta'ala.",
      "Aku niat shalat sunnah Tarawih dua rakaat karena Allah Ta'ala.",
    ),
    {
      rakaat: "8 atau 20 rakaat, tiap 2 rakaat salam",
      steps: [
        "Shalat Isya dulu, lalu Tarawih dua rakaat salam, diulang sampai 8 atau 20 rakaat mengikuti kebiasaan masjid setempat.",
        ...langkahBiasa(2),
        "Sesudah Tarawih ditutup dengan shalat Witir.",
      ],
    },
  ),
  {
    id: "witir",
    title: "Shalat Witir",
    category: "Shalat Sunnah",
    rakaat: "1, 3, 5, sampai 11 rakaat ganjil",
    waktu: "Sesudah Isya sampai sebelum Subuh, penutup shalat malam.",
    niat: niatSunnah(
      "أُصَلِّي سُنَّةً مِنَ الْوِتْرِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnatan minal witri rak'ataini lillahi ta'ala.",
      "Aku niat shalat sunnah Witir dua rakaat karena Allah Ta'ala.",
    ),
    steps: [
      "Cara yang umum tiga rakaat: dua rakaat salam dengan niat di atas, lalu satu rakaat salam.",
      ...langkahBiasa(2),
      "Satu rakaat terakhir: niat di hati, takbiratul ihram, doa iftitah, Al-Fatihah dan surah pendek, ruku, iktidal, sujud, duduk antara dua sujud, sujud lagi, tahiyat akhir, lalu salam.",
    ],
    readings: [
      {
        title: "Niat satu rakaat terakhir",
        arabic: "أُصَلِّي سُنَّةَ الْوِتْرِ رَكْعَةً لِلَّهِ تَعَالَى",
        latin: "Ushalli sunnatal witri rak'atan lillahi ta'ala.",
        meaning: "Aku niat shalat sunnah Witir satu rakaat karena Allah Ta'ala.",
      },
    ],
    closing: PENUTUP_BIASA,
    sources: [SUMBER_NIAT, SUMBER_BACAAN],
  },
  idul(false),
  idul(true),
  gerhana(false),
  gerhana(true),
  jenazah(false),
  jenazah(true),
  sunnahDua(
    "tahiyatul-masjid",
    "Shalat Tahiyatul Masjid",
    "Saat masuk masjid, sebelum duduk.",
    niatSunnah(
      "أُصَلِّي سُنَّةَ تَحِيَّةِ الْمَسْجِدِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnata tahiyyatal masjidi rak'ataini lillahi ta'ala.",
      "Aku niat shalat sunnah Tahiyatul Masjid dua rakaat karena Allah Ta'ala.",
    ),
  ),
  rawatib(
    "qabliyah-subuh",
    "Shalat Qabliyah Subuh",
    "Sebelum shalat Subuh, sesudah masuk waktu Subuh.",
    "أُصَلِّي سُنَّةَ الصُّبْحِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
    "Ushalli sunnatash shubhi rak'ataini qabliyyatan lillahi ta'ala.",
    "Aku niat shalat sunnah Subuh dua rakaat sebelum Subuh karena Allah Ta'ala.",
  ),
  rawatib(
    "qabliyah-dzuhur",
    "Shalat Qabliyah Dzuhur",
    "Sebelum shalat Dzuhur, sesudah masuk waktu Dzuhur.",
    "أُصَلِّي سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
    "Ushalli sunnatazh zhuhri rak'ataini qabliyyatan lillahi ta'ala.",
    "Aku niat shalat sunnah Dzuhur dua rakaat sebelum Dzuhur karena Allah Ta'ala.",
    "2 rakaat, boleh 4 rakaat tiap 2 salam",
  ),
  rawatib(
    "badiyah-dzuhur",
    "Shalat Ba'diyah Dzuhur",
    "Sesudah shalat Dzuhur.",
    "أُصَلِّي سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ بَعْدِيَّةً لِلَّهِ تَعَالَى",
    "Ushalli sunnatazh zhuhri rak'ataini ba'diyyatan lillahi ta'ala.",
    "Aku niat shalat sunnah Dzuhur dua rakaat sesudah Dzuhur karena Allah Ta'ala.",
    "2 rakaat, boleh 4 rakaat tiap 2 salam",
  ),
  rawatib(
    "qabliyah-ashar",
    "Shalat Qabliyah Ashar",
    "Sebelum shalat Ashar, sesudah masuk waktu Ashar.",
    "أُصَلِّي سُنَّةَ الْعَصْرِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
    "Ushalli sunnatal 'ashri rak'ataini qabliyyatan lillahi ta'ala.",
    "Aku niat shalat sunnah Ashar dua rakaat sebelum Ashar karena Allah Ta'ala.",
    "2 rakaat, boleh 4 rakaat tiap 2 salam",
  ),
  rawatib(
    "badiyah-maghrib",
    "Shalat Ba'diyah Maghrib",
    "Sesudah shalat Maghrib.",
    "أُصَلِّي سُنَّةَ الْمَغْرِبِ رَكْعَتَيْنِ بَعْدِيَّةً لِلَّهِ تَعَالَى",
    "Ushalli sunnatal maghribi rak'ataini ba'diyyatan lillahi ta'ala.",
    "Aku niat shalat sunnah Maghrib dua rakaat sesudah Maghrib karena Allah Ta'ala.",
  ),
  rawatib(
    "qabliyah-isya",
    "Shalat Qabliyah Isya",
    "Sebelum shalat Isya, sesudah masuk waktu Isya.",
    "أُصَلِّي سُنَّةَ الْعِشَاءِ رَكْعَتَيْنِ قَبْلِيَّةً لِلَّهِ تَعَالَى",
    "Ushalli sunnatal 'isya'i rak'ataini qabliyyatan lillahi ta'ala.",
    "Aku niat shalat sunnah Isya dua rakaat sebelum Isya karena Allah Ta'ala.",
  ),
  rawatib(
    "badiyah-isya",
    "Shalat Ba'diyah Isya",
    "Sesudah shalat Isya.",
    "أُصَلِّي سُنَّةَ الْعِشَاءِ رَكْعَتَيْنِ بَعْدِيَّةً لِلَّهِ تَعَالَى",
    "Ushalli sunnatal 'isya'i rak'ataini ba'diyyatan lillahi ta'ala.",
    "Aku niat shalat sunnah Isya dua rakaat sesudah Isya karena Allah Ta'ala.",
  ),
  sunnahDua(
    "hajat",
    "Shalat Hajat",
    "Saat ada keperluan atau kesulitan, di luar waktu terlarang shalat.",
    niatSunnah(
      "أُصَلِّي سُنَّةَ الْحَاجَةِ رَكْعَتَيْنِ أَدَاءً لِلَّهِ تَعَالَى",
      "Ushalli sunnatal hajati rak'ataini adaa-an lillahi ta'ala.",
      "Aku niat shalat sunnah Hajat dua rakaat tunai karena Allah Ta'ala.",
    ),
    {
      rakaat: "2 rakaat, boleh sampai 12 rakaat tiap 2 salam",
      steps: [
        ...langkahBiasa(2, {
          surah: "surah pendek, misalnya Al-Ikhlas",
        }),
        "Sesudah salam membaca shalawat, lalu doa hajat di bawah ini, lalu memohon keperluan sendiri dengan khusyuk.",
      ],
      readings: [
        {
          title: "Doa sesudah shalat Hajat",
          arabic:
            "اللَّهُمَّ إِنِّي أَسْأَلُكَ مُوجِبَاتِ رَحْمَتِكَ، وَعَزَائِمَ مَغْفِرَتِكَ، وَالْغَنِيمَةَ مِنْ كُلِّ بِرٍّ، وَالسَّلَامَةَ مِنْ كُلِّ إِثْمٍ، لَا تَدَعْ لِي ذَنْبًا إِلَّا غَفَرْتَهُ، وَلَا هَمًّا إِلَّا فَرَّجْتَهُ، وَلَا حَاجَةً هِيَ لَكَ رِضًا إِلَّا قَضَيْتَهَا يَا أَرْحَمَ الرَّاحِمِينَ",
          latin:
            "Allahumma inni as'aluka mujibati rahmatik, wa 'aza'ima maghfiratik, wal ghanimata min kulli birr, was salamata min kulli itsm. La tada' li dzanban illa ghafartahu, wa la hamman illa farrajtahu, wa la hajatan hiya laka ridhan illa qadhaitaha, ya arhamar rahimin.",
          meaning:
            "Ya Allah, aku memohon kepada-Mu sebab-sebab rahmat-Mu, ketetapan ampunan-Mu, keuntungan dari setiap kebaikan, dan keselamatan dari setiap dosa. Jangan Engkau biarkan dosa padaku kecuali Engkau ampuni, jangan kesusahan kecuali Engkau lapangkan, dan jangan keperluan yang Engkau ridhai kecuali Engkau penuhi, wahai Tuhan yang Maha Pengasih.",
        },
      ],
      closing:
        "Dua rakaat sudah cukup menurut Kemenag, boleh ditambah sampai dua belas rakaat dengan salam tiap dua rakaat.",
      sources: [SUMBER_KEMENAG_HAJAT, SUMBER_BACAAN],
    },
  ),
  sunnahDua(
    "taubat",
    "Shalat Taubat",
    "Saat ingin memohon ampun atas dosa, di luar waktu terlarang shalat.",
    niatSunnah(
      "أُصَلِّي سُنَّةَ التَّوْبَةِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnatat taubati rak'ataini lillahi ta'ala.",
      "Aku niat shalat sunnah Taubat dua rakaat karena Allah Ta'ala.",
    ),
    {
      steps: [
        "Berwudhu dengan baik, lalu shalat dua rakaat seperti shalat sunnah biasa.",
        ...langkahBiasa(2),
        "Sesudah salam memperbanyak istighfar dan memohon ampun, menyesali dosa, dan bertekad tidak mengulanginya.",
      ],
      readings: [
        {
          title: "Istighfar sesudah shalat Taubat",
          arabic:
            "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ",
          latin:
            "Astaghfirullahal 'azhim, alladzi la ilaha illa huwal hayyul qayyum, wa atubu ilaih.",
          meaning:
            "Aku memohon ampun kepada Allah yang Mahagung, tiada Tuhan selain Dia yang Maha Hidup lagi Berdiri Sendiri, dan aku bertaubat kepada-Nya.",
        },
      ],
      sources: [SUMBER_TAUBAT, SUMBER_BACAAN],
    },
  ),
  sunnahDua(
    "istikharah",
    "Shalat Istikharah",
    "Saat ragu memilih dalam urusan yang dibolehkan, di luar waktu terlarang shalat.",
    niatSunnah(
      "أُصَلِّي سُنَّةَ الِاسْتِخَارَةِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى",
      "Ushalli sunnatal istikharati rak'ataini lillahi ta'ala.",
      "Aku niat shalat sunnah Istikharah dua rakaat karena Allah Ta'ala.",
    ),
    {
      steps: [
        ...langkahBiasa(2),
        "Sesudah salam membaca doa istikharah di bawah ini. Pada kata urusan ini, sebutkan keperluan yang sedang dipertimbangkan.",
      ],
      readings: [
        {
          title: "Doa istikharah",
          arabic:
            "اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ. اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ. وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ",
          latin:
            "Allahumma inni astakhiruka bi 'ilmika, wa astaqdiruka bi qudratika, wa as'aluka min fadlikal 'azhim. Fa innaka taqdiru wa la aqdir, wa ta'lamu wa la a'lam, wa anta 'allamul ghuyub. Allahumma in kunta ta'lamu anna hadzal amra khairun li fi dini wa ma'asyi wa 'aqibati amri, faqdurhu li wa yassirhu li tsumma barik li fih. Wa in kunta ta'lamu anna hadzal amra syarrun li fi dini wa ma'asyi wa 'aqibati amri, fashrifhu 'anni wash rifni 'anhu, waqdur liyal khaira haitsu kana tsumma ardhini bih.",
          meaning:
            "Ya Allah, dengan ilmu-Mu aku memohon pilihan yang baik, dengan kekuasaan-Mu aku memohon kemampuan, dan aku memohon karunia-Mu yang agung. Engkau Maha Kuasa sedangkan aku tidak berdaya, Engkau Maha Mengetahui sedangkan aku tidak mengetahui, dan Engkau Maha Mengetahui hal-hal yang gaib. Ya Allah, jika Engkau mengetahui urusan ini baik bagiku dalam agama, kehidupan, dan akibat urusanku, takdirkanlah ia untukku, mudahkanlah ia untukku, lalu berkahilah aku di dalamnya. Jika Engkau mengetahui urusan ini buruk bagiku dalam agama, kehidupan, dan akibat urusanku, jauhkanlah ia dariku dan jauhkanlah aku darinya. Takdirkanlah kebaikan untukku di mana pun ia berada, lalu jadikanlah aku ridha dengannya.",
        },
      ],
      closing:
        "Sesudah berdoa, mantapkan hati pada pilihan yang terasa lapang dan tetap bermusyawarah bila perlu.",
      sources: [
        "Doa istikharah dari hadits Jabir, dicek ke rujukan doa istikharah (fiveprayer.app, masjidkapalmunzalan.id).",
        SUMBER_BACAAN,
      ],
    },
  ),
  jamak("jamak-taqdim-zuhur-ashar", "Shalat Jamak Taqdim (Zuhur dan Ashar)", true, false),
  jamak("jamak-takhir-zuhur-ashar", "Shalat Jamak Takhir (Zuhur dan Ashar)", false, false),
  jamak("jamak-taqdim-maghrib-isya", "Shalat Jamak Taqdim (Maghrib dan Isya)", true, true),
  jamak("jamak-takhir-maghrib-isya", "Shalat Jamak Takhir (Maghrib dan Isya)", false, true),
  {
    id: "qashar",
    title: "Shalat Qashar",
    category: "Jamak & Qashar",
    rakaat: "Shalat 4 rakaat jadi 2 rakaat",
    waktu: "Selama perjalanan, pada waktu shalatnya masing-masing.",
    steps: [
      SYARAT_SAFAR,
      "Yang diqashar hanya shalat empat rakaat: Zuhur, Ashar, dan Isya, dikerjakan dua rakaat. Maghrib tetap tiga rakaat dan Subuh tetap dua rakaat, tidak diqashar.",
      "Niat qashar dihadirkan di dalam hati saat takbiratul ihram. Bila lupa niat qashar, shalat dikerjakan sempurna empat rakaat.",
      ...langkahBiasa(2),
      "Bila bermakmum kepada imam yang mukim dan shalat sempurna, ikuti imam sampai selesai empat rakaat.",
    ],
    closing:
      "Qashar boleh tanpa jamak, jamak boleh tanpa qashar, boleh juga keduanya sekaligus. Bacaan tiap gerakan ada di halaman Bacaan Shalat.",
    sources: [SUMBER_JAMAK],
  },
  {
    id: "jamak-qashar",
    title: "Shalat Jamak Qashar",
    category: "Jamak & Qashar",
    rakaat: "Dua shalat digabung, yang 4 rakaat jadi 2",
    waktu: "Selama perjalanan, di waktu shalat pertama (taqdim) atau kedua (takhir).",
    steps: [
      SYARAT_SAFAR,
      "Jamak taqdim: di waktu shalat pertama, shalat pertama dikerjakan lebih dulu dengan niat jamak di hati pada shalat pertama, paling lambat sebelum salam, lalu langsung shalat kedua tanpa diselingi lama. Urutannya tidak boleh dibalik.",
      "Jamak takhir: niat mengakhirkan shalat pertama dihadirkan selagi masih di waktu shalat pertama, lalu di waktu shalat kedua keduanya dikerjakan berurutan tanpa diselingi lama.",
      "Qasharnya: Zuhur, Ashar, dan Isya dikerjakan dua rakaat dengan niat qashar saat takbiratul ihram. Maghrib tetap tiga rakaat dan Subuh tetap dua rakaat, tidak diqashar dan Subuh tidak dijamak.",
      "Contoh taqdim: Zuhur dua rakaat, salam, iqamah, Ashar dua rakaat. Contoh takhir: Maghrib tiga rakaat di waktu Isya, salam, iqamah, Isya dua rakaat.",
    ],
    closing:
      "Pasangan jamak hanya Zuhur dengan Ashar dan Maghrib dengan Isya. Bacaan tiap gerakan ada di halaman Bacaan Shalat.",
    sources: [SUMBER_JAMAK],
  },
];

export function filterPanduan(query: string): PanduanGuide[] {
  const q = query.trim().toLowerCase();
  if (!q) return PANDUAN_GUIDES;
  return PANDUAN_GUIDES.filter(
    (guide) =>
      guide.title.toLowerCase().includes(q) ||
      guide.category.toLowerCase().includes(q),
  );
}
