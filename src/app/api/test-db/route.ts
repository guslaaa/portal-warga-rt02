import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const [wargaCount] = await query<{ count: string }>(
      "SELECT COUNT(*) FROM warga WHERE status_aktif = true"
    );
    const [beritaCount] = await query<{ count: string }>(
      "SELECT COUNT(*) FROM berita"
    );

    return NextResponse.json({
      status: "ok",
      message: "Berhasil terhubung ke PostgreSQL portal_warga_rt02!",
      data: {
        total_warga_aktif: Number(wargaCount.count),
        total_berita: Number(beritaCount.count),
      },
    });
  } catch (error) {
    console.error("DB Error:", error);
    return NextResponse.json(
      { status: "error", message: "Gagal terhubung ke database" },
      { status: 500 }
    );
  }
}
