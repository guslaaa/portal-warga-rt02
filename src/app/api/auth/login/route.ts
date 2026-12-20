import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { createSessionToken, SESSION_COOKIE_NAME, SessionUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json(
        { message: "Email dan password wajib diisi" },
        { status: 400 }
      );
    }

    const rows = await query<{
      id: string;
      nama: string;
      email: string;
      password_hash: string;
      role: "super_admin" | "pengurus";
      jabatan: string | null;
      aktif: boolean;
    }>("SELECT * FROM users WHERE email = $1 LIMIT 1", [email.trim().toLowerCase()]);

    const user = rows[0];
    if (!user || !user.aktif) {
      return NextResponse.json(
        { message: "Email tidak ditemukan atau akun nonaktif" },
        { status: 401 }
      );
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return NextResponse.json({ message: "Password salah" }, { status: 401 });
    }

    const sessionUser: SessionUser = {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
      jabatan: user.jabatan,
    };

    const token = createSessionToken(sessionUser);
    const res = NextResponse.json({ status: "ok", user: sessionUser });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 hari
    });

    return res;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ message: "Terjadi kesalahan server" }, { status: 500 });
  }
}
