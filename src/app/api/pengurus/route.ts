import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "super_admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const rows = await query(
      `SELECT id, nama, email, role, jabatan, aktif, created_at
       FROM users
       ORDER BY created_at ASC`
    );
    return NextResponse.json({ status: "ok", data: rows });
  } catch (error) {
    console.error("GET /api/pengurus error:", error);
    return NextResponse.json(
      { message: "Gagal mengambil daftar pengurus" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const user = await getSession();
  if (!user || user.role !== "super_admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const { nama, email, password, jabatan, role } = await request.json();

    if (!nama || !email || !password) {
      return NextResponse.json(
        { message: "Nama, email, dan password wajib diisi" },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await query("SELECT id FROM users WHERE email = $1", [
      cleanEmail,
    ]);
    if (existing.length > 0) {
      return NextResponse.json(
        { message: "Email sudah terdaftar" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const assignedRole = role === "super_admin" ? "super_admin" : "pengurus";

    const [created] = await query<{
      id: string;
      nama: string;
      email: string;
      role: string;
      jabatan: string | null;
      aktif: boolean;
    }>(
      `INSERT INTO users (nama, email, password_hash, role, jabatan, aktif)
       VALUES ($1, $2, $3, $4, $5, true)
       RETURNING id, nama, email, role, jabatan, aktif`,
      [nama.trim(), cleanEmail, passwordHash, assignedRole, jabatan?.trim() || null]
    );

    await query(
      `INSERT INTO audit_logs (user_id, nama_user, aksi, entitas, keterangan)
       VALUES ($1, $2, 'TAMBAH', 'users', $3)`,
      [
        user.id,
        user.nama,
        `Menambahkan akun ${assignedRole}: ${created.nama} (${created.email})`,
      ]
    );

    return NextResponse.json({ status: "ok", data: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/pengurus error:", error);
    return NextResponse.json(
      { message: "Gagal menambahkan akun pengurus" },
      { status: 500 }
    );
  }
}
