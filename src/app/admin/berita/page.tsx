import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import AdminShell from "@/components/admin/AdminShell";
import BeritaManager, { BeritaRow } from "@/components/admin/BeritaManager";

export const dynamic = "force-dynamic";

export default async function AdminBeritaPage() {
  const user = await getSession();
  if (!user) {
    redirect("/admin/login");
  }

  const rows = await query<BeritaRow>(`
    SELECT id, judul, slug, ringkasan, isi_lengkap,
           tanggal_kegiatan::text AS tanggal_kegiatan,
           foto_url, status
    FROM berita
    ORDER BY tanggal_kegiatan DESC, created_at DESC
  `);

  return (
    <AdminShell user={user}>
      <BeritaManager initialData={rows} />
    </AdminShell>
  );
}
