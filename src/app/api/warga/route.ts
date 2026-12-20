import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status") || "aktif"; // 'aktif' | 'arsip'
    const isAktif = statusParam !== "arsip";

    const rows = await query(
      `SELECT id, nama_lengkap, jenis_kelamin, gang, no_rumah, status_hunian,
              tahun_lahir, kategori_usia, label_sosial, no_wa_darurat,
              jumlah_anggota_keluarga, status_aktif, alasan_arsip, diarsipkan_pada,
              created_at, updated_at
       FROM warga
       WHERE status_aktif = $1
       ORDER BY gang ASC, no_rumah ASC, nama_lengkap ASC`,
      [isAktif]
    );

    return NextResponse.json({ status: "ok", data: rows });
  } catch (error) {
    console.error("GET /api/warga error:", error);
    return NextResponse.json({ message: "Gagal mengambil data warga" }, { status: 500 });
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
      nama_lengkap,
      jenis_kelamin,
      gang,
      no_rumah,
      status_hunian,
      tahun_lahir,
      kategori_usia,
      label_sosial,
      no_wa_darurat,
      jumlah_anggota_keluarga,
    } = body;

    if (!nama_lengkap || !gang || !no_rumah) {
      return NextResponse.json(
        { message: "Nama lengkap, gang, dan nomor rumah wajib diisi" },
        { status: 400 }
      );
    }

    const [created] = await query<{ id: string; nama_lengkap: string }>(
      `INSERT INTO warga (
        nama_lengkap, jenis_kelamin, gang, no_rumah, status_hunian,
        tahun_lahir, kategori_usia, label_sosial, no_wa_darurat, jumlah_anggota_keluarga
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *`,
      [
        nama_lengkap.trim(),
        jenis_kelamin || "Laki-laki",
        gang.trim(),
        no_rumah.trim(),
        status_hunian || "Tetap",
        tahun_lahir ? Number(tahun_lahir) : null,
        kategori_usia || "Produktif",
        label_sosial || "Reguler",
        no_wa_darurat?.trim() || null,
        jumlah_anggota_keluarga ? Number(jumlah_anggota_keluarga) : 1,
      ]
    );

    await query(
      `INSERT INTO audit_logs (user_id, nama_user, aksi, entitas, keterangan)
       VALUES ($1, $2, 'TAMBAH', 'warga', $3)`,
      [user.id, user.nama, `Menambahkan data warga: ${created.nama_lengkap}`]
    );

    return NextResponse.json({ status: "ok", data: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/warga error:", error);
    return NextResponse.json({ message: "Gagal menambah data warga" }, { status: 500 });
  }
}
