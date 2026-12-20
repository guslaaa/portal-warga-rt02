import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

function makeSlug(judul: string) {
  const base = judul
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 160);
  const suffix = Date.now().toString(36).slice(-5);
  return `${base || "berita"}-${suffix}`;
}

export async function GET() {
  try {
    const data = await query(
      `SELECT * FROM berita ORDER BY tanggal_kegiatan DESC, created_at DESC`
    );
    return NextResponse.json({ status: "ok", data });
  } catch (error) {
    console.error("GET /api/berita error:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data berita." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      judul,
      ringkasan,
      isi_lengkap,
      tanggal_kegiatan,
      lokasi,
      foto_url,
      galeri_urls,
      status,
      tampil_hero,
    } = body;

    if (!judul || !ringkasan) {
      return NextResponse.json(
        { message: "Judul dan ringkasan wajib diisi." },
        { status: 400 }
      );
    }

    const safeStatus = status === "tayang" ? "tayang" : "draft";
    const safeDate = tanggal_kegiatan
      ? String(tanggal_kegiatan).slice(0, 10)
      : new Date().toISOString().slice(0, 10);
    const safeGaleri = Array.isArray(galeri_urls)
      ? galeri_urls.map((u) => String(u).trim()).filter(Boolean)
      : [];
    const slug = makeSlug(String(judul));

    const [inserted] = await query(
      `INSERT INTO berita (
        judul, slug, ringkasan, isi_lengkap, tanggal_kegiatan,
        lokasi, foto_url, galeri_urls, status, tampil_hero, penulis_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        String(judul).trim(),
        slug,
        String(ringkasan).trim(),
        isi_lengkap ? String(isi_lengkap).trim() : null,
        safeDate,
        lokasi ? String(lokasi).trim() : null,
        foto_url ? String(foto_url).trim() : null,
        safeGaleri,
        safeStatus,
        Boolean(tampil_hero),
        user.id || null,
      ]
    );

    return NextResponse.json({ status: "ok", data: inserted }, { status: 201 });
  } catch (error) {
    console.error("POST /api/berita error:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan berita." },
      { status: 500 }
    );
  }
}
