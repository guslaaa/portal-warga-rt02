import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import AdminShell from "@/components/admin/AdminShell";
import SuratManager, { SuratRow } from "@/components/admin/SuratManager";

export const dynamic = "force-dynamic";

export default async function AdminSuratPage() {
  const user = await getSession();
  if (!user) {
    redirect("/admin/login");
  }

  const rows = await query<SuratRow>(`
    SELECT id, nomor_surat, tanggal_surat::text AS tanggal_surat,
           nama_warga, jenis_surat, keperluan
    FROM surat_keluar
    ORDER BY tanggal_surat DESC, created_at DESC
  `);

  return (
    <AdminShell user={user}>
      <SuratManager initialData={rows} />
    </AdminShell>
  );
}
