/* Semua isi yang perlu diganti pengembang ada di berkas ini. */
const WA = ''; // isi 628xxxx supaya tombol kunjungan membuka WhatsApp
const KONTAK = {
  alamat: 'Jalan Teduh Raya 1, Bogor, Jawa Barat',
  telp: '(0251) 555 0123',
  surel: 'halo@clusterteduh.example',
  jam: 'Setiap hari, 09.00 sampai 17.00',
};

// Tipe rumah. w: lebar bangunan di maket (meter), lt: jumlah lantai
const TIPE = {
  tunas: {
    n: 'Tunas',
    w: 7.4,
    lt: 1,
    lb: 72,
    lh: 120,
    kt: 2,
    km: 1,
    mobil: 1,
    harga: 1180000000,
    d: 'Satu lantai untuk berdua atau bertiga. Atapnya tinggi, jadi panas naik dan keluar lewat celah bubungan.',
  },
  dahan: {
    n: 'Dahan',
    w: 8.4,
    lt: 2,
    lb: 132,
    lh: 135,
    kt: 3,
    km: 2,
    mobil: 1,
    harga: 1860000000,
    d: 'Dua lantai dengan ruang keluarga yang tembus dari depan ke taman belakang.',
  },
  rimbun: {
    n: 'Rimbun',
    w: 10.2,
    lt: 2,
    lb: 196,
    lh: 165,
    kt: 4,
    km: 3,
    mobil: 2,
    harga: 2740000000,
    d: 'Dua lantai yang lebih lebar, dengan ruang kerja di balkon dan kamar tamu di bawah.',
  },
};
// Blok: U utara, S selatan, T timur, B barat. Tiap unit: [tipe, status]  status: t tersedia, p dipesan, x terjual
const BLOK = {
  U: ['dahan t', 'dahan x', 'tunas t', 'dahan t', 'rimbun p', 'dahan t', 'tunas x', 'dahan t', 'tunas t'],
  S: ['tunas x', 'dahan t', 'tunas x', 'dahan p', 'rimbun t', 'tunas t', 'dahan x', 'dahan t', 'tunas t'],
  T: ['rimbun t', 'rimbun x', 'rimbun t'],
  B: ['rimbun p', 'rimbun t'],
};
const HADAP = {
  U: ['Selatan', 'Muka rumah jarang kena matahari langsung, terutama di tengah tahun. Ruang depannya terang dan tetap sejuk.'],
  S: ['Utara', 'Muka rumah menghadap taman dan paling terang di tengah tahun. Kisi kayu yang menahan silaunya.'],
  T: ['Barat', 'Dapat matahari sore. Kisi kayu di lantai dua memotong silaunya mulai jam tiga.'],
  B: ['Timur', 'Matahari pagi masuk ke ruang keluarga sampai sekitar jam sembilan, setelah itu teduh.'],
};
const STATUS = { t: 'Tersedia', p: 'Dipesan', x: 'Terjual' };

const FAKTA = [
  [23, 'rumah saja'],
  [46, 'persen lahan hijau'],
  [138, 'pohon peneduh'],
  [7, 'menit ke gerbang tol'],
];
const VISI = 'Kebanyakan rumah dibangun dulu, baru dicarikan AC. Kami mulai dari arah matahari, baru menggambar dindingnya.';
const PRINSIP = [
  ['Taman di tengah', 'Semua rumah menghadap taman yang sama. Tidak ada rumah yang membelakangi pohon.'],
  ['Mobil di pinggir', 'Jalan hanya melingkar di luar taman, jadi anak bisa menyeberang ke rumput tanpa ditunggui.'],
  ['Kabel di bawah', 'Listrik dan internet lewat tanah. Langitnya bersih, dahannya bebas tumbuh.'],
];

// Enam langkah bongkar rumah: [judul, isi, catatan]
const BONGKAR = [
  [
    'Rumah utuh',
    'Dari luar terlihat sederhana: kotak putih, kisi kayu, dinding bata, atap pelana. Tiap bagiannya punya tugas menahan panas.',
    'Seret untuk memutar rumahnya.',
  ],
  [
    'Atap berongga',
    'Dua lapis dengan celah udara di antaranya. Panas yang menempel di genteng keluar lewat bubungan sebelum sampai ke plafon.',
    'Tepinya menjorok hampir satu meter.',
  ],
  [
    'Kisi yang memotong matahari',
    'Bilah kayu berjarak dua belas sentimeter. Cahaya masuk, silaunya tertahan, dan orang dari jalan tidak bisa melihat ke dalam.',
    'Perhatikan bayangannya bergerak dari pagi ke sore.',
  ],
  [
    'Angin yang bisa lewat',
    'Bukaan di depan dan di belakang berhadapan lurus. Angin masuk dari taman, melewati ruang keluarga, lalu keluar ke halaman belakang.',
    'Tidak ada tembok di tengah jalannya.',
  ],
  [
    'Air hujan pulang ke tanah',
    'Talang dari atap mengalir ke sumur resapan di bawah rumput. Jalan depan tetap kering, tanamannya tetap minum.',
    'Satu sumur resapan untuk setiap rumah.',
  ],
  ['Disusun lagi', 'Selesai. Semua bagian kembali ke tempatnya, dan sekarang giliranmu memilih wajahnya.', ''],
];
// Pilihan fasad: [nama, warna]
const FASAD = {
  cat: [
    'Dinding',
    [
      ['Kapur', '#f1efe9'],
      ['Pasir', '#d8c5a8'],
      ['Lumut', '#8b9a83'],
      ['Arang', '#4a4d4f'],
    ],
  ],
  bata: [
    'Aksen',
    [
      ['Bata', '#a8603f'],
      ['Batu putih', '#d9d5cb'],
      ['Andesit', '#5c6062'],
      ['Bata tua', '#6f4232'],
    ],
  ],
  kisi: [
    'Kisi',
    [
      ['Jati', '#a8683a'],
      ['Ulin', '#5f3a24'],
      ['Abu', '#a59f94'],
      ['Hitam', '#2a2a2b'],
    ],
  ],
  atap: [
    'Atap',
    [
      ['Arang', '#3a3d42'],
      ['Cokelat', '#5d4436'],
      ['Hijau tua', '#33493d'],
      ['Terakota', '#a14b2c'],
    ],
  ],
};

// Foto: i berkas, z peta kedalaman, fd titik fokus awal
const FOTO = [
  {
    i: 'ruang_a',
    z: 'ruang',
    j: 7.25,
    n: 'Ruang keluarga, pagi',
    d: 'Matahari rendah masuk lewat kisi dan menggaris lantai. Ini jam paling enak untuk kopi pertama.',
    fd: 0.22,
  },
  {
    i: 'ruang_b',
    z: 'ruang',
    j: 12.5,
    n: 'Siang, tanpa lampu',
    d: 'Matahari sudah di atas atap. Ruangnya terang dari taman, tapi tidak ada sinar yang jatuh ke sofa.',
    fd: 0.22,
  },
  {
    i: 'ruang_c',
    z: 'ruang',
    j: 16.75,
    n: 'Sore yang hangat',
    d: 'Cahaya kembali dari samping, kali ini lebih kuning. Kisi yang sama, bayangan yang berbeda.',
    fd: 0.22,
  },
  {
    i: 'ruang_d',
    z: 'ruang',
    j: 19.5,
    n: 'Malam',
    d: 'Pintu kaca digeser, lampu gantung menyala, dan udara dari taman masih masuk.',
    fd: 0.22,
  },
  {
    i: 'dapur',
    z: 'dapur',
    j: 8,
    n: 'Dapur yang ikut ngobrol',
    d: 'Meja pulau menghadap ruang keluarga. Yang masak tidak ketinggalan cerita.',
    fd: 0.3,
  },
  {
    i: 'kamar',
    z: 'kamar',
    j: 15.5,
    n: 'Kamar yang tidak silau',
    d: 'Jendelanya selebar dinding, kisinya yang mengatur seberapa banyak cahaya masuk.',
    fd: 0.3,
  },
  {
    i: 'luar_pagi',
    z: 'pagi',
    j: 9,
    n: 'Dari trotoar',
    d: 'Tipe Dahan dengan dinding Kapur, kisi Jati, dan aksen bata merah.',
    fd: 0.4,
  },
];

// Lokasi: [nama, menit naik mobil, menit saat jam sibuk, km]
const LOKASI = [
  ['Taman dan lapangan', 1, 1, 0.1],
  ['Sekolah dasar', 4, 6, 1.2],
  ['Pasar pagi', 5, 8, 1.6],
  ['Gerbang tol', 7, 13, 3.1],
  ['Stasiun kereta', 9, 15, 3.8],
  ['Rumah sakit', 11, 17, 4.6],
  ['Pusat belanja', 14, 24, 6.2],
  ['Kebun raya', 18, 29, 8.4],
];
