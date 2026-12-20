import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { message: "File Excel tidak ditemukan" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(Buffer.from(arrayBuffer), { type: "buffer" });
    const firstSheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: "",
    });

    if (rows.length === 0) {
      return NextResponse.json(
        { message: "File Excel kosong atau format baris tidak terbaca" },
        { status: 400 }
      );
    }

    let berhasil = 0;
    let dilewati = 0;

    for (const row of rows) {
      const nama_lengkap = String(row.nama_lengkap ?? "").trim();
      const nik = String(row.nik ?? "").trim();
      const no_kk = String(row.no_kk ?? "").trim() || null;
      const alamat = String(row.alamat ?? "").trim() || null;
      const tgl_lahir_raw = row.tgl_lahir;
      const no_wa = String(row.no_wa ?? "").trim() || null;
      const status_tinggal =
        String(row.status_tinggal ?? "Tetap").trim() || "Tetap";
      const kategori_sosial =
        String(row.kategori_sosial ?? "Umum").trim() || "Umum";

      if (!nama_lengkap) {
        dilewati++;
        continue;
      }

      // Format tanggal lahir jika terbaca sebagai Date/serial number dari Excel
      let tgl_lahir: string | null = null;
      if (typeof tgl_lahir_raw === "number") {
        const parsed = XLSX.SSF.parse_date_code(tgl_lahir_raw);
        if (parsed) {
          const y = parsed.y;
          const m = String(parsed.m).padStart(2, "0");
          const d = String(parsed.d).padStart(2, "0");
          tgl_lahir = `${y}-${m}-${d}`;
        }
      } else if (tgl_lahir_raw) {
        const clean = String(tgl_lahir_raw).trim().slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
          tgl_lahir = clean;
        }
      }

      const result = await query(
        `INSERT INTO warga (
          nama_lengkap, nik, no_kk, alamat, tgl_lahir, no_wa,
          status_tinggal, kategori_sosial, aktif
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
        ON CONFLICT (nik) DO NOTHING
        RETURNING id`,
        [
          nama_lengkap,
          nik || null,
          no_kk,
          alamat,
          tgl_lahir,
          no_wa,
          status_tinggal,
          kategori_sosial,
        ]
      );

      if (result.length > 0) {
        berhasil++;
      } else {
        dilewati++;
      }
    }

    await query(
      `INSERT INTO audit_logs (user_id, nama_user, aksi, entitas, keterangan)
       VALUES ($1, $2, 'IMPORT', 'warga', $3)`,
      [
        user.id,
        user.nama,
        `Import Excel data warga: ${berhasil} berhasil, ${dilewati} dilewati`,
      ]
    );

    return NextResponse.json({
      status: "ok",
      berhasil,
      dilewati,
      message: `Import selesai: ${berhasil} warga ditambahkan, ${dilewati} dilewati.`,
    });
  } catch (error) {
    console.error("POST /api/warga/import error:", error);
    return NextResponse.json(
      { message: "Gagal memproses file Excel. Pastikan nama kolom sesuai template." },
      { status: 500 }
    );
  }
}
