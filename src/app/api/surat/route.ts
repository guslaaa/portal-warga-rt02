import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await query(
      `SELECT * FROM surat_keluar ORDER BY tanggal_surat DESC, created_at DESC`
    );
    return NextResponse.json({ status: "ok", data });
  } catch (error) {
    console.error("GET /api/surat error:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data surat." },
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

    if (!nomor_surat || !nama_pemohon || !keperluan || !tanggal_surat) {
      return NextResponse.json(
        { message: "Nomor surat, nama pemohon, keperluan, dan tanggal wajib diisi." },
        { status: 400 }
      );
    }

    const [inserted] = await query(
      `INSERT INTO surat_keluar (
        nomor_surat, tanggal_surat, nama_warga, jenis_surat,
        keperluan, nik, no_kk, alamat, keterangan, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        String(nomor_surat).trim(),
        String(tanggal_surat).slice(0, 10),
        String(nama_pemohon).trim(), // masuk ke kolom nama_warga
        "Surat Pengantar",           // masuk ke kolom jenis_surat
        String(keperluan).trim(),
        nik ? String(nik).trim() : null,
        no_kk ? String(no_kk).trim() : null,
        alamat ? String(alamat).trim() : null,
        keterangan ? String(keterangan).trim() : null,
        status || "Selesai",
      ]
    );

    return NextResponse.json({ status: "ok", data: inserted }, { status: 201 });
  } catch (error) {
    console.error("POST /api/surat error:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan surat ke database." },
      { status: 500 }
    );
  }
}
