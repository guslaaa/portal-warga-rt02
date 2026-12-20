import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import AdminShell from "@/components/admin/AdminShell";
import WargaManager, { WargaRow } from "@/components/admin/WargaManager";

export const dynamic = "force-dynamic";

export default async function AdminWargaPage() {
  const user = await getSession();
  if (!user) {
    redirect("/admin/login");
  }

  const rows = await query<WargaRow>(`
    SELECT id, nama_lengkap, jenis_kelamin, gang, no_rumah, status_hunian,
           tahun_lahir, kategori_usia, label_sosial, no_wa_darurat,
           jumlah_anggota_keluarga, status_aktif, alasan_arsip
    FROM warga
    WHERE status_aktif = true
    ORDER BY gang ASC, no_rumah ASC, nama_lengkap ASC
  `);

  return (
    <AdminShell user={user}>
      <WargaManager initialData={rows} />
    </AdminShell>
  );
}
