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
      nomor_surat,
      nama_pemohon,
      nik,
      no_kk,
      alamat,
      keperluan,
      keterangan,
      tanggal_surat,
      status,
    } = body;

    const [updated] = await query(
      `UPDATE surat_keluar
       SET nomor_surat = $1,
           nama_pemohon = $2,
           nik = $3,
           no_kk = $4,
           alamat = $5,
           keperluan = $6,
           keterangan = $7,
           tanggal_surat = $8,
           status = $9
       WHERE id = $10
       RETURNING *`,
      [
        String(nomor_surat).trim(),
        String(nama_pemohon).trim(),
        nik ? String(nik).trim() : null,
        no_kk ? String(no_kk).trim() : null,
        alamat ? String(alamat).trim() : null,
        String(keperluan).trim(),
        keterangan ? String(keterangan).trim() : null,
        String(tanggal_surat).slice(0, 10),
        status || "Selesai",
        id,
      ]
    );

    if (!updated) {
      return NextResponse.json({ message: "Surat tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ status: "ok", data: updated });
  } catch (error) {
    console.error("PUT /api/surat/[id] error:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui surat." },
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
    await query(`DELETE FROM surat_keluar WHERE id = $1`, [id]);
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("DELETE /api/surat/[id] error:", error);
    return NextResponse.json(
      { message: "Gagal menghapus surat." },
      { status: 500 }
    );
  }
}
