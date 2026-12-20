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
    const { nama, jabatan, no_wa, keterangan, foto_url, urutan, aktif } = body;

    if (!nama || !jabatan) {
      return NextResponse.json(
        { message: "Nama dan jabatan wajib diisi." },
        { status: 400 }
      );
    }

    const [updated] = await query(
      `UPDATE struktur_pengurus
       SET nama = $1,
           jabatan = $2,
           no_wa = $3,
           keterangan = $4,
           foto_url = $5,
           urutan = $6,
           aktif = $7
       WHERE id = $8
       RETURNING *`,
      [
        String(nama).trim(),
        String(jabatan).trim(),
        no_wa ? String(no_wa).trim() : null,
        keterangan ? String(keterangan).trim() : null,
        foto_url ? String(foto_url).trim() : null,
        Number.isFinite(Number(urutan)) ? Number(urutan) : 0,
        Boolean(aktif),
        id,
      ]
    );

    if (!updated) {
      return NextResponse.json(
        { message: "Data pengurus tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ status: "ok", data: updated });
  } catch (error) {
    console.error("PUT /api/struktur-pengurus/[id] error:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui data pengurus." },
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
    await query(`DELETE FROM struktur_pengurus WHERE id = $1`, [id]);
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("DELETE /api/struktur-pengurus/[id] error:", error);
    return NextResponse.json(
      { message: "Gagal menghapus data pengurus." },
      { status: 500 }
    );
  }
}
