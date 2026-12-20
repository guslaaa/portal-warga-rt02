import { query } from "@/lib/db";

export interface PublicBerita {
  id: string;
  judul: string;
  slug: string;
  ringkasan: string;
  isi_lengkap: string | null;
  tanggal_kegiatan: string;
  lokasi: string | null;
  foto_url: string | null;
  galeri_urls: string[];
}

export async function getPublishedBerita(limit = 6): Promise<PublicBerita[]> {
  try {
    const rows = await query<PublicBerita>(
      `SELECT id, judul, slug, ringkasan, isi_lengkap,
              tanggal_kegiatan::text AS tanggal_kegiatan,
              lokasi, foto_url, galeri_urls
       FROM berita
       WHERE status = 'tayang'
       ORDER BY tanggal_kegiatan DESC, created_at DESC
       LIMIT $1`,
      [limit]
    );

    return rows.map((row) => ({
      ...row,
      galeri_urls: Array.isArray(row.galeri_urls) ? row.galeri_urls : [],
    }));
  } catch (error) {
    console.error("Gagal mengambil berita publik:", error);
    return [];
  }
}
