import {
  HeroSlide,
  ActivityItem,
  KasRecord,
  JimpitanRecord,
  JimpitanScheduleItem,
  ServiceLetter,
  CommitteeMember,
} from "@/types/portal";

export const PORTAL_CONFIG = {
  rtName: "RT 02 / RW 05",
  kelurahan: "Kel. Bojongsalaman",
  kecamatan: "Kec. Semarang Barat",
  kota: "Kota Semarang",
  address: "Jl. Puspanjolo Selatan No. 201, Bojongsalaman, Semarang Barat, Kota Semarang 50141",
  googleMapsUrl: "https://maps.google.com/?q=Puspanjolo+Selatan+Bojongsalaman+Semarang+Barat",
  googleMapsEmbedUrl:
    "https://www.google.com/maps?q=Puspanjolo%20Selatan%20Bojongsalaman%20Semarang%20Barat&t=&z=15&ie=UTF8&iwloc=&output=embed",

  // Kontak WhatsApp Utama (Ganti dengan link grup & nomor WA pengurus)
  waGroupUrl: "https://chat.whatsapp.com/GANTI_DENGAN_LINK_GRUP_WA_RT02",
  adminWaNumber: "6281234567890",

  /**
   * ============================================================================
   * PANDUAN MENGHUBUNGKAN GOOGLE SHEETS KE PORTAL WARGA:
   * 1. Buka Google Sheets bendahara yang memiliki 2 tab: "Kas_RT" dan "Jimpitan".
   * 2. Klik menu File -> Bagikan (Share) -> Publikasikan ke web (Publish to web).
   * 3. Pilih tab "Kas_RT" dan format "Nilai yang dipisahkan koma (.csv)" -> Publikasikan -> Salin URL.
   * 4. Ulangi untuk tab "Jimpitan" sebagai (.csv) -> Salin URL.
   * 5. Tempelkan kedua URL tersebut di bawah ini (biarkan kosong "" untuk memakai data simulasi).
   * ============================================================================
   */
sheetsCsvUrls: {
    kasRt:
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vSgbL8iiLGxxRKiZRihCQ7HtUncuW7pBzlRU_RBZg2yj7sMeFy3KvSq3DzjBibUjmBElFekKhqD7rWR/pub?gid=0&single=true&output=csv",
    jimpitan:
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vSgbL8iiLGxxRKiZRihCQ7HtUncuW7pBzlRU_RBZg2yj7sMeFy3KvSq3DzjBibUjmBElFekKhqD7rWR/pub?gid=1160605105&single=true&output=csv",
    jadwalJimpitan:
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vSgbL8iiLGxxRKiZRihCQ7HtUncuW7pBzlRU_RBZg2yj7sMeFy3KvSq3DzjBibUjmBElFekKhqD7rWR/pub?gid=198570679&single=true&output=csv",
  },
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    date: "Minggu, 20 Desember 2026 • 06.30 WIB",
    location: "Puspanjolo Selatan & Saluran Utama RT 02",
    title: "Kerja Bakti Lingkungan & Fogging Nyamuk DBD",
    description:
      "Pembersihan sedimentasi saluran air menjelang puncak musim hujan dilanjutkan penyemprotan fogging bersama Puskesmas Bojongsalaman.",
    image:
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1600&q=80",
    targetSection: "#kegiatan",
  },
  {
    id: "slide-2",
    date: "Sabtu, 26 Desember 2026 • 19.30 WIB",
    location: "Balai Warga RT 02 / RW 05 Bojongsalaman",
    title: "Rapat Koordinasi Akhir Tahun & Laporan Kas Warga",
    description:
      "Pemaparan transparansi buku kas tahunan, evaluasi keamanan lingkungan malam hari, serta perencanaan program kerja 2027.",
    image:
      "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1600&q=80",
    targetSection: "#keuangan",
  },
  {
    id: "slide-3",
    date: "Rabu, 30 Desember 2026 • 08.00 WIB",
    location: "Posyandu Melati RT 02 Bojongsalaman",
    title: "Posyandu Balita, Pemeriksaan Lansia & Cek Tensi Gratis",
    description:
      "Pelayanan penimbangan balita, pemberian makanan tambahan (PMT), serta pemeriksaan tekanan darah dan gula darah bagi warga lansia.",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1600&q=80",
    targetSection: "#kegiatan",
  },
];

export const ACTIVITIES_DATA: ActivityItem[] = [
  {
    id: "act-1",
    title: "Kerja Bakti Pembersihan Selokan & Fogging DBD",
    category: "Kerja Bakti",
    status: "Mendatang",
    date: "Minggu, 20 Desember 2026",
    time: "06.30 – 09.30 WIB",
    location: "Sepanjang Gang Puspanjolo Selatan RT 02",
    organizer: "Seksi Kebersihan & Lingkungan",
    summary:
      "Pembersihan sedimentasi saluran air utama dan penyemprotan fogging serentak untuk mencegah demam berdarah.",
    fullDescription:
      "Mengingat intensitas hujan di wilayah Semarang Barat mulai meningkat, seluruh kepala keluarga diharapkan berpartisipasi membersihkan saluran drainase depan rumah masing-masing dilanjutkan fogging massal bersama tim Puskesmas Bojongsalaman.",
    images: [
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "act-2",
    title: "Musyawarah Warga & Evaluasi Keamanan Lingkungan",
    category: "Musyawarah",
    status: "Mendatang",
    date: "Sabtu, 26 Desember 2026",
    time: "19.30 – 21.30 WIB",
    location: "Balai Warga RT 02 / RW 05",
    organizer: "Pengurus Inti & Seksi Keamanan",
    summary:
      "Pembahasan jadwal ronda malam tahun baru, penambahan titik lampu penerangan jalan, dan laporan saldo akhir tahun.",
    fullDescription:
      "Seluruh warga RT 02 / RW 05 diundang hadir dalam musyawarah bulanan untuk menyepakati jadwal pengamanan malam pergantian tahun, pemasangan 2 titik CCTV tambahan di akses gang, serta audit terbuka kas RT.",
    images: [
      "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "act-3",
    title: "Penghijauan & Penataan Taman Tanaman Toga",
    category: "Kerja Bakti",
    status: "Terlaksana",
    date: "15 November 2026",
    time: "07.00 – 09.30 WIB",
    location: "Taman Sudut Puspanjolo Selatan",
    organizer: "Pokja Lingkungan Hidup & PKK",
    summary:
      "Penanaman bibit tanaman obat keluarga (jahe merah, kunyit, serai) serta pengecatan ulang pot dan pembatas gang.",
    fullDescription:
      "Warga bersama ibu-ibu PKK RT 02 menata kembali sudut lahan kosong menjadi taman TOGA produktif yang rapi, asri, dan dapat dimanfaatkan oleh seluruh warga Bojongsalaman.",
    images: [
      "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "act-4",
    title: "Bakti Sosial & Santunan Lansia RT 02 Bojongsalaman",
    category: "Sosial",
    status: "Terlaksana",
    date: "28 Oktober 2026",
    time: "09.00 – 11.30 WIB",
    location: "Wilayah RT 02 / RW 05",
    organizer: "Seksi Sosial & PKK RT 02",
    summary:
      "Penyaluran paket sembako dan bingkisan kesehatan bagi 14 warga lansia yang bersumber dari dana sosial dan donatur warga.",
    fullDescription:
      "Pengurus RT bersama kader PKK menyalurkan paket sembako langsung ke kediaman warga lansia dan keluarga yang membutuhkan sebagai wujud kepedulian dan gotong royong warga RT 02.",
    images: [
      "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
    ],
  },
];

export const LETTER_SERVICES: ServiceLetter[] = [
  {
    id: "surat-domisili",
    title: "Surat Pengantar KTP, Kartu Keluarga (KK) & Pindah Domisili",
    subtitle: "Untuk pembuatan KTP baru/hilang, perubahan data KK, atau surat keterangan pindah masuk/keluar.",
    duration: "Selesai di hari yang sama",
    requirements: [
      "Fotokopi Kartu Keluarga (KK) terbaru (1 lembar)",
      "Fotokopi KTP pemohon / kepala keluarga",
      "Surat keterangan pindah dari daerah asal (khusus warga pindah masuk ke Bojongsalaman)",
      "Mengisi formulir permohonan pengantar dari Ketua RT 02",
    ],
    waTemplate:
      "Halo Pengurus RT 02/RW 05 Bojongsalaman, saya warga ingin mengurus Surat Pengantar KTP/KK/Domisili. Mohon info waktu bertemu untuk tanda tangan pengantar.",
  },
  {
    id: "surat-skck",
    title: "Surat Pengantar SKCK & Keterangan Berkelakuan Baik",
    subtitle: "Persyaratan administrasi melamar pekerjaan, pendaftaran CPNS/BUMN, maupun keperluan pendidikan.",
    duration: "± 15 menit (jika berkas lengkap)",
    requirements: [
      "Fotokopi KTP dan Kartu Keluarga (KK) yang masih berlaku",
      "Pas foto berwarna ukuran 4x6 (2 lembar, latar belakang merah/biru sesuai kebutuhan Polsek)",
      "Tidak sedang tersangkut permasalahan hukum/ketertiban di lingkungan RT 02",
    ],
    waTemplate:
      "Halo Pengurus RT 02/RW 05 Bojongsalaman, saya warga ingin mengurus Surat Pengantar SKCK. Kapan saya bisa menghadap untuk tanda tangan?",
  },
  {
    id: "surat-sku",
    title: "Surat Keterangan Usaha (SKU) & Domisili Tempat Usaha",
    subtitle: "Pengantar pengajuan NIB (OSS), pengajuan KUR perbankan, atau legalitas UMKM warga.",
    duration: "Selesai di hari yang sama",
    requirements: [
      "Fotokopi KTP pemilik usaha dan Kartu Keluarga (KK)",
      "Foto lokasi/tempat usaha yang berada di wilayah RT 02 / RW 05",
      "Informasi nama usaha, jenis bidang usaha, dan tahun mulai beroperasi",
    ],
    waTemplate:
      "Halo Pengurus RT 02/RW 05 Bojongsalaman, saya warga ingin mengurus Surat Keterangan Usaha (SKU) untuk keperluan administrasi usaha saya.",
  },
  {
    id: "surat-nikah",
    title: "Surat Pengantar Nikah (N1–N4) & Keterangan Kelahiran/Kematian",
    subtitle: "Dokumen pengantar ke Kelurahan Bojongsalaman dan KUA Kecamatan Semarang Barat.",
    duration: "1 hari kerja",
    requirements: [
      "Fotokopi KTP & KK calon mempelai beserta orang tua (untuk pengantar nikah)",
      "Surat keterangan lahir dari bidan/rumah sakit (untuk akta kelahiran)",
      "Surat keterangan kematian dari dokter/RS & KTP almarhum (untuk akta kematian)",
    ],
    waTemplate:
      "Halo Pengurus RT 02/RW 05 Bojongsalaman, saya warga ingin mengurus Surat Pengantar Nikah / Keterangan Kependudukan.",
  },
  {
    id: "lapor-tamu",
    title: "Lapor Tamu Menginap 1x24 Jam & Pendataan Penghuni Kos/Kontrakan",
    subtitle: "Wajib lapor bagi tamu luar kota yang menginap atau penyewa rumah baru di wilayah RT 02.",
    duration: "Bisa langsung via WhatsApp",
    requirements: [
      "Foto identitas (KTP/SIM) tamu atau penyewa baru",
      "Alamat rumah/kos yang ditempati beserta nama pemilik rumah",
      "Estimasi lama tinggal atau periode sewa",
    ],
    waTemplate:
      "Halo Pengurus RT 02/RW 05 Bojongsalaman, saya ingin melaporkan tamu menginap / penghuni baru di alamat rumah saya.",
  },
];

export const KETUA_RT: CommitteeMember = {
  id: "ketua",
  name: "Bpk. Ardiansyah",
  role: "Ketua RT 02 / RW 05",
  duty: "Penanggung jawab koordinasi warga, pelayanan administrasi wilayah, dan sinergi bersama RW 05 & Kelurahan Bojongsalaman.",
  photo:
    "/pengurus/hero.jpg",
  whatsapp: "628977605566",
  badges: ["Ketua RT 02 / RW 05", "Periode 2025–2028", "Fast Response WA"],
};

export const COMMITTEE_MEMBERS: CommitteeMember[] = [
  {
    id: "sekretaris",
    name: "Bpk. Syukur.",
    role: "Sekretaris RT",
    duty: "Administrasi surat pengantar warga, pendataan KK, notulensi rapat, dan pengelolaan informasi digital portal.",
    photo:
        "/pengurus/syukur.jpg",
    whatsapp: "6281220388865",
  },
  {
    id: "bendahara",
    name: "Bpk. Slamet (Pak Di)",
    role: "Bendahara RT",
    duty: "Pencatatan arus kas bulanan, rekapitulasi dana jimpitan warga, dan laporan transparansi keuangan.",
    photo:
      "/pengurus/hero.jpg",
    whatsapp: "6288238622277",
  },
  {
    id: "keamanan",
    name: "Bpk. Bambang Sutrisno",
    role: "Seksi Keamanan & Jimpitan",
    duty: "Koordinator jadwal ronda malam, pengelolaan pos kamling, dan pengumpulan jimpitan rutin.",
    photo:
      "/pengurus/hero.jpg",
    whatsapp: "6281234567893",
  },
  {
    id: "kebersihan",
    name: "Bpk. Agus Setiawan",
    role: "Seksi Kebersihan & Lingkungan",
    duty: "Koordinator kerja bakti, pengelolaan sampah warga, saluran air, dan penerangan jalan lingkungan.",
    photo:
      "/pengurus/hero.jpg",
    whatsapp: "6281234567894",
  },
  {
    id: "pkk",
    name: "Ibu Siti Aminah, S.Pd.",
    role: "Ketua PKK & Seksi Sosial",
    duty: "Koordinator kegiatan ibu-ibu PKK, Posyandu balita/lansia, serta penyaluran dana sosial & duka.",
    photo:
      "/pengurus/hero.jpg",
    whatsapp: "6281234567895",
  },
  {
    id: "pemuda",
    name: "Sdr. Rizal Kurniawan",
    role: "Seksi Pemuda & Olahraga",
    duty: "Koordinator Karang Taruna RT 02, kegiatan peringatan hari besar nasional, dan olahraga warga.",
    photo:
      "/pengurus/hero.jpg",
    whatsapp: "6281234567896",
  },
];

// Data Simulasi / Fallback Otomatis jika URL Google Sheets CSV belum diisi
export const FALLBACK_KAS_DATA: KasRecord[] = [
  {
    id: "kas-1",
    tanggal: "14 Des 2026",
    bulan: "Desember",
    uraian: "Iuran Kas & Kebersihan Warga Gang Puspanjolo Selatan I (28 KK)",
    kategori: "Iuran Wajib",
    jenis: "Pemasukan",
    nominal: 2800000,
  },
  {
    id: "kas-2",
    tanggal: "12 Des 2026",
    bulan: "Desember",
    uraian: "Iuran Kas & Kebersihan Warga Gang Puspanjolo Selatan II (24 KK)",
    kategori: "Iuran Wajib",
    jenis: "Pemasukan",
    nominal: 2400000,
  },
  {
    id: "kas-3",
    tanggal: "10 Des 2026",
    bulan: "Desember",
    uraian: "Honor Petugas Kebersihan & Pengangkutan Sampah Bulanan",
    kategori: "Kebersihan",
    jenis: "Pengeluaran",
    nominal: 1650000,
  },
  {
    id: "kas-4",
    tanggal: "07 Des 2026",
    bulan: "Desember",
    uraian: "Pembelian 4 Unit Lampu LED PJU Gang 2 & Kabel 20 Meter",
    kategori: "Infrastruktur",
    jenis: "Pengeluaran",
    nominal: 920000,
  },
  {
    id: "kas-5",
    tanggal: "03 Des 2026",
    bulan: "Desember",
    uraian: "Donasi Sukarela Kas Sosial dari H. Sulaiman (Blok A-12)",
    kategori: "Donasi",
    jenis: "Pemasukan",
    nominal: 750000,
  },
  {
    id: "kas-6",
    tanggal: "25 Nov 2026",
    bulan: "November",
    uraian: "Konsumsi Kerja Bakti & Penataan Taman Toga Bojongsalaman",
    kategori: "Kegiatan Warga",
    jenis: "Pengeluaran",
    nominal: 680000,
  },
  {
    id: "kas-7",
    tanggal: "18 Nov 2026",
    bulan: "November",
    uraian: "Santunan Duka & Besuk Warga Sakit (3 Keluarga)",
    kategori: "Dana Sosial",
    jenis: "Pengeluaran",
    nominal: 900000,
  },
  {
    id: "kas-8",
    tanggal: "15 Nov 2026",
    bulan: "November",
    uraian: "Rekap Iuran Kas & Keamanan Warga Bulan November",
    kategori: "Iuran Wajib",
    jenis: "Pemasukan",
    nominal: 5100000,
  },
  {
    id: "kas-9",
    tanggal: "25 Okt 2026",
    bulan: "Oktober",
    uraian: "Saldo Awal Pindahan Buku Kas Triwulan III",
    kategori: "Saldo Awal",
    jenis: "Pemasukan",
    nominal: 6450000,
  },
  {
    id: "kas-10",
    tanggal: "18 Okt 2026",
    bulan: "Oktober",
    uraian: "Perbaikan Portal Keamanan Utama & Gembok Pos Ronda",
    kategori: "Keamanan",
    jenis: "Pengeluaran",
    nominal: 550000,
  },
];

export const FALLBACK_JIMPITAN_DATA: JimpitanRecord[] = [
  {
    id: "jmp-1",
    periode: "Pekan 2 - Des 2026",
    wilayah: "Gang Puspanjolo Selatan I",
    petugas: "Regu Ronda Malam Minggu",
    tanggal: "13 Des 2026",
    nominal: 485000,
  },
  {
    id: "jmp-2",
    periode: "Pekan 2 - Des 2026",
    wilayah: "Gang Puspanjolo Selatan II",
    petugas: "Regu Ronda Malam Rabu",
    tanggal: "10 Des 2026",
    nominal: 420000,
  },
  {
    id: "jmp-3",
    periode: "Pekan 1 - Des 2026",
    wilayah: "Gang Puspanjolo Selatan I",
    petugas: "Regu Ronda Malam Sabtu",
    tanggal: "06 Des 2026",
    nominal: 510000,
  },
  {
    id: "jmp-4",
    periode: "Pekan 1 - Des 2026",
    wilayah: "Gang Puspanjolo Selatan II",
    petugas: "Regu Ronda Malam Kamis",
    tanggal: "03 Des 2026",
    nominal: 445000,
  },
  {
    id: "jmp-5",
    periode: "Rekap Bulan November 2026",
    wilayah: "Seluruh Wilayah RT 02 / RW 05",
    petugas: "4 Regu Ronda Bergilir",
    tanggal: "30 Nov 2026",
    nominal: 1890000,
  },
];