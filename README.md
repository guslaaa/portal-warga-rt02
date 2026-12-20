# Portal Warga RT 02 / RW 05 — Bojongsalaman

Sistem informasi dan administrasi digital warga **RT 02 / RW 05, Kelurahan Bojongsalaman, Kecamatan Semarang Barat, Kota Semarang**. Dibangun menggunakan **Next.js (App Router)**, **PostgreSQL**, dan integrasi **Google Sheets**.

## ✨ Fitur Utama

### 🌐 Halaman Publik
- **Hero Slider Dinamis:** Menampilkan kegiatan utama pilihan admin dengan animasi *Ken Burns*, *fade-up text*, *progress bar*, dan *pause on hover*.
- **Berita & Kegiatan Warga:** Daftar dokumentasi kegiatan dilengkapi modal detail dan **galeri multi-foto** (slider & thumbnail).
- **Transparansi Keuangan & Jimpitan:** Sinkronisasi otomatis dengan Google Sheets untuk menampilkan arus kas, hasil jimpitan, dan jadwal petugas jimpitan.
- **Layanan Surat:** Informasi alur pengurusan surat pengantar warga.
- **Struktur Pengurus & Peta Wilayah:** Daftar pengurus dinamis dari database dengan integrasi WhatsApp, peta Google Maps, dan nomor darurat.

### 🔐 Panel Admin (`/admin`)
- **Manajemen Data Warga:** CRUD warga aktif & arsip, import Excel, export CSV, dan **Cetak / Save as PDF** lengkap dengan Kop Surat resmi RT 02 / RW 05.
- **Manajemen Berita & Kegiatan:** Upload foto sampul utama, upload **multi-foto galeri**, lokasi kegiatan, status Draft/Tayang, dan opsi tampil di Hero Slider.
- **Manajemen Struktur Pengurus:** Mengatur jabatan, tugas & tanggung jawab, foto, dan nomor WhatsApp pengurus.
- **Surat Keluar & Manajemen Akun:** Pencatatan administrasi surat keluar serta pengelolaan akun admin (khusus *super_admin*).
- **Mode Gelap / Terang:** Dukungan *dark mode* yang tersimpan otomatis di browser.

## 🛠️ Teknologi
- **Framework:** Next.js (App Router) & React
- **Styling:** Tailwind CSS & Lucide Icons
- **Database:** PostgreSQL (`pg`)
- **Integrasi Eksternal:** Google Sheets (untuk data Kas & Jimpitan)
- **Deployment:** Vercel

## ⚙️ Instalasi Lokal

1. Clone repository:
   ```bash
   git clone [https://github.com/guslaaa/portal-warga-rt02.git](https://github.com/guslaaa/portal-warga-rt02.git)
   cd portal-warga-rt02
