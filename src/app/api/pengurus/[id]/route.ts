import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user || user.role !== "super_admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const { aktif } = await request.json();

    if (id === user.id && aktif === false) {
      return NextResponse.json(
        { message: "Tidak bisa menonaktifkan akun sendiri" },
        { status: 400 }
      );
    }

    const [updated] = await query<{ id: string; nama: string; aktif: boolean }>(
      `UPDATE users SET aktif = $1 WHERE id = $2 RETURNING id, nama, aktif`,
      [Boolean(aktif), id]
    );

    if (!updated) {
      return NextResponse.json(
        { message: "Akun tidak ditemukan" },
        { status: 404 }
      );
    }

    await query(
      `INSERT INTO audit_logs (user_id, nama_user, aksi, entitas, keterangan)
       VALUES ($1, $2, 'EDIT', 'users', $3)`,
      [
        user.id,
        user.nama,
        `${updated.aktif ? "Mengaktifkan" : "Menonaktifkan"} akun: ${updated.nama}`,
      ]
    );

    return NextResponse.json({ status: "ok", data: updated });
  } catch (error) {
    console.error("PATCH /api/pengurus/[id] error:", error);
    return NextResponse.json(
      { message: "Gagal mengubah status akun" },
      { status: 500 }
    );
  }
}
