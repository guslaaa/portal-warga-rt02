import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const email = "admin@rt02.local";
    const passwordPlain = "admin123"; // nanti bisa diganti lewat dashboard
    const existing = await query("SELECT id FROM users WHERE email = $1", [email]);

    if (existing.length > 0) {
      return NextResponse.json({
        status: "ok",
        message: "Akun Super Admin sudah ada.",
        login: { email },
      });
    }

    const passwordHash = await bcrypt.hash(passwordPlain, 10);
    await query(
      `INSERT INTO users (nama, email, password_hash, role, jabatan)
       VALUES ($1, $2, $3, $4, $5)`,
      ["Admin IT RT 02", email, passwordHash, "super_admin", "IT Admin"]
    );

    return NextResponse.json({
      status: "ok",
      message: "Akun Super Admin berhasil dibuat!",
      login: { email, password: passwordPlain },
    });
  } catch (error) {
    console.error("Seed Admin Error:", error);
    return NextResponse.json(
      { status: "error", message: "Gagal membuat akun admin" },
      { status: 500 }
    );
  }
}
