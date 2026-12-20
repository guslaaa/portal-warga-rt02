import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const data = await query(
      `SELECT * FROM struktur_pengurus ORDER BY urutan ASC, created_at ASC`
    );
    return NextResponse.json({ status: "ok", data });
  } catch (error) {
    console.error("GET /api/struktur-pengurus error:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data struktur pengurus." },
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
    const { nama, jabatan, no_wa, keterangan, foto_url, urutan, aktif } = body;

    if (!nama || !jabatan) {
      return NextResponse.json(
        { message: "Nama dan jabatan wajib diisi." },
        { status: 400 }
      );
    }

    const [inserted] = await query(
      `INSERT INTO struktur_pengurus (
        nama, jabatan, no_wa, keterangan, foto_url, urutan, aktif
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        String(nama).trim(),
        String(jabatan).trim(),
        no_wa ? String(no_wa).trim() : null,
        keterangan ? String(keterangan).trim() : null,
        foto_url ? String(foto_url).trim() : null,
        Number.isFinite(Number(urutan)) ? Number(urutan) : 0,
        aktif !== undefined ? Boolean(aktif) : true,
      ]
    );

    return NextResponse.json({ status: "ok", data: inserted }, { status: 201 });
  } catch (error) {
    console.error("POST /api/struktur-pengurus error:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan data pengurus." },
      { status: 500 }
    );
  }
}
