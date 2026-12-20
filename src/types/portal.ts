export interface HeroSlide {
  id: string;
  date: string;
  location: string;
  title: string;
  description: string;
  image: string;
  targetSection: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  category: "Kerja Bakti" | "Sosial" | "Musyawarah";
  status: "Mendatang" | "Terlaksana";
  date: string;
  time: string;
  location: string;
  organizer: string;
  summary: string;
  fullDescription: string;
  images: string[];
}

export interface KasRecord {
  id: string;
  tanggal: string;
  bulan: string;
  uraian: string;
  kategori: string;
  jenis: "Pemasukan" | "Pengeluaran";
  nominal: number;
}

export interface JimpitanRecord {
  id: string;
  periode: string;
  wilayah: string;
  petugas: string;
  tanggal: string;
  nominal: number;
}

export interface ServiceLetter {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  requirements: string[];
  waTemplate: string;
}

export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  duty: string;
  photo: string;
  whatsapp: string;
  badges?: string[];
}

export interface JimpitanScheduleItem {
  id: string;
  tanggal: string;
  hari: string;
  regu: string;
  petugas: string;
  wilayah: string;
}