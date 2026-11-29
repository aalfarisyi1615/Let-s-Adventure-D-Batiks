import { StationConfig, StationId } from '../types/game';

export const SOURCE_ATTRIBUTION = {
  title: 'Buku Siswa & Panduan Guru Seni Rupa SMP/MTs Kelas VII (Kurikulum Merdeka)',
  unit: 'Unit 2: Mendesain — Menggambar & Membuat Pola Ragam Hias',
  publisher: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi (Kemendikbudristek)',
};

export const BATIK_PALETTE = [
  { name: 'Sogan Cokelat', hex: '#7A4928' },
  { name: 'Nila Indigo', hex: '#1E3A5F' },
  { name: 'Krem Gading', hex: '#F3E7CE' },
  { name: 'Hitam Malam', hex: '#231D18' },
  { name: 'Terakota', hex: '#B84A32' },
  { name: 'Emas Kunyit', hex: '#C58F2B' },
  { name: 'Hijau Lumut', hex: '#3A6347' },
];

export const STATIONS: Record<StationId, StationConfig> = {
  gerbang: {
    id: 'gerbang',
    order: 1,
    name: 'Gerbang Pengenalan',
    subtitle: 'Gapura Kawung',
    zoneTitle: 'Konsep Dasar Mendesain & Ragam Hias',
    worldPosition: [0, 0, -10.5],
    accentHex: '#C58F2B',
    activityType: 'quiz',
    slides: [
      {
        id: 'g1',
        kicker: 'Pos 1 · Konsep Inti',
        title: 'Apa Itu Mendesain & Ragam Hias?',
        summary:
          'Dalam Buku Seni Rupa Kelas VII Kurikulum Merdeka, mendesain adalah kegiatan merancang pola atau gambar rencana yang memadukan garis, bentuk, dan warna untuk memperindah suatu benda atau karya.',
        keyPoints: [
          'Ragam hias (ornamen) adalah karya seni rupa yang disusun berulang atau teratur untuk menghias permukaan bidang 2D maupun 3D.',
          'Motif ragam hias dapat diamati dari bentuk alam sekitar (organis) maupun bentuk ilmu ukur (geometris).',
          'Di Indonesia, ragam hias hadir pada kain batik, ukiran kayu, tenun, dan keramik tradisional.',
        ],
        visualType: 'desain_intro',
        caption: 'Ragam hias menggubah bentuk dasar menjadi hiasan berpola yang indah dan fungsional.',
      },
      {
        id: 'g2',
        kicker: 'Pos 1 · Teknik Penggayaan',
        title: 'Mengenal Teknik Stilasi',
        summary:
          'Saat menggambar ragam hias dari objek alam (seperti daun atau burung), seniman tidak menggambarnya persis seperti foto, melainkan menggunakan teknik stilasi.',
        keyPoints: [
          'Stilasi adalah penggayaan atau penyederhanaan bentuk objek asli menjadi bentuk dekoratif yang lebih indah.',
          'Meski digayakan atau disederhanakan, ciri khas asli dari objek tersebut tetap dipertahankan dan mudah dikenali.',
          'Contohnya: lekukan daun disederhanakan menjadi garis lengkung berirama pada batik.',
        ],
        visualType: 'stilasi',
        caption: 'Perubahan bentuk daun alami menjadi motif dekoratif yang terstruktur melalui stilasi.',
      },
    ],
    questions: [
      {
        id: 'q_g1',
        question: 'Apa tujuan utama dari pembuatan ragam hias (ornamen) pada sebuah karya seni atau benda pakai?',
        options: [
          {
            id: 'a',
            label: 'Memperindah dan memberi nilai estetis pada permukaan bidang',
            isCorrect: true,
            feedback:
              'Tepat sekali! Ragam hias berfungsi menghias serta memperindah permukaan bidang, baik pada kain batik, kayu, maupun benda pakai lainnya.',
          },
          {
            id: 'b',
            label: 'Mengganti fungsi utama benda agar tidak dapat dipakai sehari-hari',
            isCorrect: false,
            feedback:
              'Kurang tepat. Ragam hias justru memperkaya keindahan benda tanpa menghilangkan fungsi utamanya.',
          },
          {
            id: 'c',
            label: 'Meniru foto objek alam persis tanpa perubahan garis apa pun',
            isCorrect: false,
            feedback:
              'Belum tepat. Ragam hias umumnya mengalami penggayaan atau penyederhanaan (stilasi), bukan sekadar tiruan foto.',
          },
        ],
      },
      {
        id: 'q_g2',
        question:
          'Rina mengamati bentuk bunga melati di halaman sekolah, lalu menyederhanakan kelopaknya menjadi garis lengkung dekoratif untuk pola batik. Teknik yang digunakan Rina adalah...',
        options: [
          {
            id: 'a',
            label: 'Perspektif titik hilang',
            isCorrect: false,
            feedback:
              'Perspektif adalah teknik menggambar kedalaman ruang 3D, bukan penggayaan motif ragam hias.',
          },
          {
            id: 'b',
            label: 'Stilasi (penggayaan bentuk)',
            isCorrect: true,
            feedback:
              'Benar! Stilasi adalah teknik menyederhanakan dan menggayakan bentuk objek asli agar lebih dekoratif tanpa meninggalkan ciri khas aslinya.',
          },
          {
            id: 'c',
            label: 'Arsir silang realis',
            isCorrect: false,
            feedback:
              'Arsir silang digunakan untuk memberi efek gelap-terang dalam gambar bentuk, bukan penyederhanaan motif.',
          },
        ],
      },
      {
        id: 'q_g3',
        question: 'Manakah pernyataan yang tepat mengenai kegiatan "mendesain" menurut pembelajaran Seni Rupa Kelas VII?',
        options: [
          {
            id: 'a',
            label: 'Hanya menempel gambar yang sudah jadi tanpa perencanaan pola',
            isCorrect: false,
            feedback:
              'Kurang tepat. Mendesain selalu diawali dengan pengamatan dan perancangan pola yang terencana.',
          },
          {
            id: 'b',
            label: 'Kegiatan merancang pola atau gambar rencana dengan memadukan unsur garis, bentuk, dan warna',
            isCorrect: true,
            feedback:
              'Hebat! Mendesain berarti membuat rancangan yang terstruktur menggunakan unsur-unsur seni rupa sebelum diterapkan pada karya.',
          },
          {
            id: 'c',
            label: 'Menggambar secara acak tanpa memperhatikan keseimbangan bidang',
            isCorrect: false,
            feedback:
              'Belum tepat. Desain ragam hias membutuhkan keseimbangan, keteraturan, dan perencanaan unsur rupa.',
          },
        ],
      },
    ],
  },

  taman: {
    id: 'taman',
    order: 2,
    name: 'Taman Motif',
    subtitle: 'Pendopo Empat Motif',
    zoneTitle: 'Eksplorasi 4 Jenis Motif Ragam Hias',
    worldPosition: [11.5, 0, 0],
    accentHex: '#3A6347',
    activityType: 'classification',
    slides: [
      {
        id: 't1',
        kicker: 'Pos 2 · Motif Alam',
        title: 'Ragam Hias Flora & Fauna',
        summary:
          'Sumber inspirasi ragam hias di Nusantara sangat dekat dengan alam sekitar, yaitu dunia tumbuhan (flora) dan hewan (fauna).',
        keyPoints: [
          'Flora (Vegetal): Menggunakan bentuk daun, bunga, buah, atau sulur tumbuhan yang digayakan.',
          'Fauna (Animal): Menggunakan bentuk hewan seperti burung Cendrawasih (Papua), kupu-kupu, ikan, gajah, atau komodo (NTT).',
          'Motif flora dan fauna sering menjadi simbol kearifan lokal setiap daerah di Indonesia.',
        ],
        visualType: 'motif_flora',
        caption: 'Kiri: Motif Flora (sulur daun & bunga). Kanan: Motif Fauna (burung & kupu-kupu terstilasi).',
      },
      {
        id: 't2',
        kicker: 'Pos 2 · Motif Terstruktur & Manusia',
        title: 'Ragam Hias Geometris & Figuratif',
        summary:
          'Selain tumbuhan dan hewan, ragam hias juga memanfaatkan bangun ilmu ukur serta figur manusia yang digayakan.',
        keyPoints: [
          'Geometris: Dikembangkan dari bentuk ilmu ukur seperti lingkaran, segitiga, persegi, belah ketupat, zigzag, dan garis lengkung teratur (contoh: Batik Kawung, Parang, Tumpal).',
          'Figuratif: Menggunakan objek manusia atau bagian tubuh manusia melalui proses stilasi (contoh: motif wayang atau ukiran topeng Nusantara).',
        ],
        visualType: 'motif_geometris',
        caption: 'Motif Geometris (Kawung & Tumpal) serta Motif Figuratif hasil stilasi figur manusia.',
      },
    ],
    classificationItems: [
      {
        id: 'c1',
        title: 'Motif Sulur Daun & Melati',
        description: 'Rangkaian tangkai melengkung dengan kelopak bunga dan dedaunan simetris.',
        svgType: 'daun_sulur',
        correctCategory: 'flora',
        feedbackCorrect: 'Benar! Sulur daun dan bunga melati termasuk ragam hias Flora (tumbuhan).',
        feedbackWrong: 'Perhatikan bentuk daun dan bunganya — motif ini terinspirasi dari tumbuhan, yaitu Flora.',
      },
      {
        id: 'c2',
        title: 'Motif Kawung (Empat Bulatan)',
        description: 'Susunan empat bentuk elips/lingkaran simetris yang bertemu di satu titik pusat.',
        svgType: 'kawung',
        correctCategory: 'geometris',
        feedbackCorrect: 'Tepat! Batik Kawung disusun dari unsur bangun datar lingkaran/elips yang terukur, termasuk motif Geometris.',
        feedbackWrong: 'Coba amati strukturnya: Kawung tersusun dari bangun lingkaran/elips yang terukur dan simetris, jadi termasuk Geometris.',
      },
      {
        id: 'c3',
        title: 'Motif Burung Cendrawasih',
        description: 'Bentuk burung berbulu ekor panjang khas Papua yang digayakan dengan garis dekoratif.',
        svgType: 'cendrawasih',
        correctCategory: 'fauna',
        feedbackCorrect: 'Betul! Burung Cendrawasih adalah bentuk hewan khas Papua, sehingga masuk ke ragam hias Fauna.',
        feedbackWrong: 'Objek utamanya adalah burung (hewan), maka pengelompokannya adalah motif Fauna.',
      },
      {
        id: 'c4',
        title: 'Motif Figur Wayang Stilasi',
        description: 'Siluet wajah dan tubuh tokoh manusia yang disederhanakan secara dekoratif pada kain.',
        svgType: 'wayang',
        correctCategory: 'figuratif',
        feedbackCorrect: 'Luar biasa! Objek manusia yang digayakan termasuk dalam ragam hias Figuratif.',
        feedbackWrong: 'Motif ini menampilkan sosok manusia yang digayakan, sehingga termasuk kategori Figuratif.',
      },
      {
        id: 'c5',
        title: 'Motif Tumpal & Belah Ketupat',
        description: 'Deretan segitiga sama kaki berulang yang dipadukan dengan belah ketupat pada tepi kain.',
        svgType: 'parang_tumpal',
        correctCategory: 'geometris',
        feedbackCorrect: 'Sempurna! Segitiga dan belah ketupat adalah bangun ilmu ukur yang membentuk ragam hias Geometris.',
        feedbackWrong: 'Segitiga dan belah ketupat adalah bangun datar ilmu ukur, jadi motif ini termasuk Geometris.',
      },
    ],
  },

  sanggar: {
    id: 'sanggar',
    order: 3,
    name: 'Sanggar Pola',
    subtitle: 'Rumah Canting & Studio Pola',
    zoneTitle: 'Pola Organis, Pola Geometris & Simetri',
    worldPosition: [-11.5, 0, 0],
    accentHex: '#1E3A5F',
    activityType: 'studio_quiz',
    slides: [
      {
        id: 's1',
        kicker: 'Pos 3 · Jenis Pola',
        title: 'Pola Organis vs. Pola Geometris',
        summary:
          'Dalam Unit 2 Buku Seni Rupa Kelas VII, siswa mempelajari dua kategori besar pola sebelum menggambar ragam hias.',
        keyPoints: [
          'Pola Organis: Pola yang terinspirasi dari bentuk alam yang bebas, lentur, dan mengalir (seperti lengkung daun, aliran air, awan).',
          'Pola Geometris: Pola yang terstruktur, terukur, dan menggunakan pengulangan bangun datar (lingkaran, persegi, segitiga, belah ketupat, garis lurus/lengkung).',
        ],
        visualType: 'pola_organis_geometris',
        caption: 'Pola organis mengalir alami, sedangkan pola geometris tersusun terukur dan berulang.',
      },
      {
        id: 's2',
        kicker: 'Pos 3 · Prinsip Pengulangan',
        title: 'Pengulangan & Simetri dalam Pola Batik',
        summary:
          'Agar ragam hias tampak harmonis dan rapi di atas kain, motif disusun menggunakan prinsip pengulangan (repetisi) dan keseimbangan simetris.',
        keyPoints: [
          'Simetri Cermin (Mirror): Motif di sisi kiri dan kanan atau atas dan bawah saling berhadapan seimbang.',
          'Pengulangan Kisi (Grid): Motif diulang rapi mengikuti garis kotak-kotak (seperti batik cap atau kawung).',
          'Pengulangan Memusat (Radial): Motif diputar mengelilingi satu titik pusat sehingga membentuk pola ceplok atau mandala.',
        ],
        visualType: 'simetri_pengulangan',
        caption: 'Tiga teknik pengulangan yang akan kamu praktikkan langsung di Studio Pola Geometris.',
      },
      {
        id: 's3',
        kicker: 'Pos 3 · Langkah Berkarya',
        title: 'Tahapan Membuat Pola Ragam Hias',
        summary:
          'Mengikuti panduan Kurikulum Merdeka, membuat pola ragam hias dilakukan bertahap agar hasilnya proporsional.',
        keyPoints: [
          '1. Mengamati objek atau bangun geometris di sekitar.',
          '2. Menentukan jenis pola dan garis bantu (kisi atau sumbu simetri).',
          '3. Membuat sketsa motif dasar dan mengulangnya secara teratur.',
          '4. Menyempurnakan detail dan memberi warna harmonis (misalnya palet batik sogan, nila, dan krem).',
        ],
        visualType: 'tahapan_desain',
        caption: 'Mulai dari garis bantu simetri hingga pewarnaan yang harmonis.',
      },
    ],
    questions: [
      {
        id: 'q_s1',
        question:
          'Perbedaan paling mendasar antara pola organis dan pola geometris dalam mendesain ragam hias adalah...',
        options: [
          {
            id: 'a',
            label: 'Pola organis mengikuti bentuk alam yang lentur, sedangkan pola geometris terukur dari bangun ilmu ukur',
            isCorrect: true,
            feedback:
              'Tepat! Pola organis terinspirasi aliran bentuk alam yang luwes, sedangkan pola geometris disusun dari bangun ukur seperti persegi, segitiga, dan lingkaran.',
          },
          {
            id: 'b',
            label: 'Pola organis hanya boleh memakai warna hitam, sedangkan pola geometris harus berwarna-warni',
            isCorrect: false,
            feedback:
              'Belum tepat. Pemilihan warna dapat bervariasi pada kedua jenis pola sesuai konsep desainnya.',
          },
          {
            id: 'c',
            label: 'Pola geometris tidak menggunakan pengulangan motif sama sekali',
            isCorrect: false,
            feedback:
              'Sebaliknya, pola geometris justru sangat mengandalkan pengulangan teratur dan simetri.',
          },
        ],
      },
      {
        id: 'q_s2',
        question:
          'Mengapa kita perlu membuat garis bantu (seperti garis kisi atau sumbu simetri) sebelum menggambar pola ragam hias?',
        options: [
          {
            id: 'a',
            label: 'Agar susunan motif menjadi seimbang, teratur, dan proporsional saat diulang',
            isCorrect: true,
            feedback:
              'Betul sekali! Garis bantu menjaga jarak, ukuran, dan keseimbangan simetris antar-motif tetap rapi.',
          },
          {
            id: 'b',
            label: 'Agar gambar terlihat penuh coretan acak',
            isCorrect: false,
            feedback:
              'Kurang tepat. Garis bantu dibuat tipis sebagai panduan struktur yang rapi, bukan coretan acak.',
          },
          {
            id: 'c',
            label: 'Karena pola ragam hias tidak boleh diubah ukurannya',
            isCorrect: false,
            feedback:
              'Belum tepat. Ukuran motif bisa disesuaikan, dan garis bantu menolong kita menjaga proporsinya.',
          },
        ],
      },
    ],
  },

  galeri: {
    id: 'galeri',
    order: 4,
    name: 'Galeri Evaluasi',
    subtitle: 'Balai Apresiasi Nusantara',
    zoneTitle: 'Evaluasi Pemahaman & Sikap Apresiatif',
    worldPosition: [0, 0, 10.5],
    accentHex: '#B84A32',
    activityType: 'final_eval',
    slides: [
      {
        id: 'e1',
        kicker: 'Pos 4 · Apresiasi Budaya',
        title: 'Menghargai & Melestarikan Ragam Hias Nusantara',
        summary:
          'Memahami pola ragam hias bukan hanya soal menggambar garis dan warna, tetapi juga menumbuhkan sikap bangga dan menghargai karya budaya daerah Indonesia.',
        keyPoints: [
          'Setiap motif batik memiliki sejarah, kearifan lokal, dan makna budaya dari daerah asalnya.',
          'Sikap berkarya yang baik: teliti dalam menyusun pola, sabar mengikuti tahapan desain, dan jujur berkreasi (mengembangkan ide sendiri, bukan sekadar menjiplak).',
          'Kamu siap membuktikan pemahamanmu di Evaluasi Akhir Balai Apresiasi!',
        ],
        visualType: 'sikap_apresiasi',
        caption: 'Karya ragam hias yang dibuat dengan ketelitian dan penghormatan budaya mencerminkan Pelajar Pancasila.',
      },
    ],
    questions: [
      {
        id: 'q_e1',
        question:
          'Sebuah kain batik memiliki susunan belah ketupat, lingkaran kecil di sudutnya, dan segitiga tumpal di bagian tepi yang berulang simetris. Motif apakah yang mendominasi kain tersebut?',
        options: [
          {
            id: 'a',
            label: 'Ragam hias Geometris',
            isCorrect: true,
            feedback:
              'Sangat tepat! Belah ketupat, lingkaran, dan segitiga adalah bangun ilmu ukur yang tersusun berulang simetris, ciri khas motif Geometris.',
          },
          {
            id: 'b',
            label: 'Ragam hias Figuratif',
            isCorrect: false,
            feedback:
              'Belum tepat. Motif figuratif menggunakan objek manusia, bukan susunan belah ketupat dan segitiga.',
          },
          {
            id: 'c',
            label: 'Ragam hias Fauna',
            isCorrect: false,
            feedback:
              'Belum tepat. Motif fauna bersumber dari bentuk hewan, bukan bangun datar ilmu ukur.',
          },
        ],
      },
      {
        id: 'q_e2',
        question:
          'Urutan langkah yang benar saat merancang pola ragam hias di kelas Seni Rupa adalah...',
        options: [
          {
            id: 'a',
            label: 'Langsung mewarnai bidang kosong → Menggambar garis bantu → Mengamati objek',
            isCorrect: false,
            feedback:
              'Urutannya terbalik. Pewarnaan dilakukan setelah sketsa pola terbentuk.',
          },
          {
            id: 'b',
            label: 'Mengamati bentuk referensi → Menentukan pola & garis bantu → Membuat sketsa stilasi berulang → Mewarnai harmonis',
            isCorrect: true,
            feedback:
              'Hebat! Itulah tahapan sistematis mendesain pola ragam hias agar hasilnya rapi dan seimbang.',
          },
          {
            id: 'c',
            label: 'Menghapus semua garis → Menentukan tema → Menggambar tanpa pola',
            isCorrect: false,
            feedback:
              'Kurang tepat. Desain ragam hias selalu berangkat dari pengamatan dan perencanaan pola.',
          },
        ],
      },
      {
        id: 'q_e3',
        context: 'Studi Sikap Apresiatif',
        question:
          'Saat melihat karya pola batik temanmu yang menggabungkan motif tumpal segitiga dan bunga melati dari daerahnya, sikap apresiatif paling tepat yang sebaiknya kamu tunjukkan adalah...',
        options: [
          {
            id: 'a',
            label: 'Menghargai perpaduan motif daerah tersebut dan memberi masukan positif tentang keseimbangan polanya',
            isCorrect: true,
            feedback:
              'Sikap terpuji! Menghargai karya orang lain dan mengapresiasi kekayaan ragam hias daerah adalah wujud cinta budaya Nusantara.',
          },
          {
            id: 'b',
            label: 'Mengejek karyanya karena tidak meniru persis batik dari majalah luar negeri',
            isCorrect: false,
            feedback:
              'Sikap tersebut kurang menghargai karya seni dan kekayaan budaya lokal bangsa sendiri.',
          },
          {
            id: 'c',
            label: 'Menyalin persis desain teman tersebut dan mengakuinya sebagai karyamu sendiri',
            isCorrect: false,
            feedback:
              'Menjiplak karya orang lain melanggar sikap jujur dalam berkarya seni.',
          },
        ],
      },
      {
        id: 'q_e4',
        context: 'Studi Kasus Studio Pola',
        question:
          'Jika kamu ingin membuat motif bunga segi delapan yang berputar mengelilingi satu titik pusat seperti motif Ceplok pada batik, mode pengulangan apakah yang paling efektif digunakan?',
        options: [
          {
            id: 'a',
            label: 'Pengulangan Memusat (Radial)',
            isCorrect: true,
            feedback:
              'Benar sekali! Pengulangan radial memutar bentuk mengelilingi satu titik pusat secara simetris, sangat pas untuk motif Ceplok atau mandala.',
          },
          {
            id: 'b',
            label: 'Bentuk Tunggal tanpa pengulangan',
            isCorrect: false,
            feedback:
              'Bentuk tunggal tidak menghasilkan pengulangan memusat yang seimbang di sekeliling titik pusat.',
          },
          {
            id: 'c',
            label: 'Garis acak tanpa pusat',
            isCorrect: false,
            feedback:
              'Motif Ceplok membutuhkan keteraturan di sekeliling titik pusat, bukan garis acak.',
          },
        ],
      },
    ],
  },

  studio: {
    id: 'studio',
    order: 5,
    name: 'Studio Desain',
    subtitle: 'Anjungan Kreasi & Simpan Karya',
    zoneTitle: 'Eksplorasi, Kreasi & Simpan Desain Pola',
    worldPosition: [11.5, 0, -11.5],
    accentHex: '#C58F2B',
    activityType: 'design_studio',
    slides: [],
  },
};

export const STATION_ORDER: StationId[] = ['gerbang', 'taman', 'sanggar', 'galeri', 'studio'];
