import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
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

    const [updated] = await query(
      `UPDATE berita
       SET judul = $1,
           ringkasan = $2,
           isi_lengkap = $3,
           tanggal_kegiatan = $4,
           lokasi = $5,
           foto_url = $6,
           galeri_urls = $7,
           status = $8,
           tampil_hero = $9,
           updated_at = now()
       WHERE id = $10
       RETURNING *`,
      [
        String(judul).trim(),
        String(ringkasan).trim(),
        isi_lengkap ? String(isi_lengkap).trim() : null,
        safeDate,
        lokasi ? String(lokasi).trim() : null,
        foto_url ? String(foto_url).trim() : null,
        safeGaleri,
        safeStatus,
        Boolean(tampil_hero),
        id,
      ]
    );

    if (!updated) {
      return NextResponse.json(
        { message: "Berita tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ status: "ok", data: updated });
  } catch (error) {
    console.error("PUT /api/berita/[id] error:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui berita." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    await query(`DELETE FROM berita WHERE id = $1`, [id]);
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("DELETE /api/berita/[id] error:", error);
    return NextResponse.json(
      { message: "Gagal menghapus berita." },
      { status: 500 }
    );
  }
}
