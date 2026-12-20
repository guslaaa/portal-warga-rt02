import { notFound, redirect } from "next/navigation";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";
import SuratPrintView, { SuratDetail } from "@/components/admin/SuratPrintView";

export const dynamic = "force-dynamic";

export default async function CetakSuratPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSession();
  if (!user) redirect("/admin/login");

  const { id } = await params;

  const [surat] = await query<SuratDetail>(
    `SELECT * FROM surat_keluar WHERE id = $1 LIMIT 1`,
    [id]
  );

  if (!surat) {
    notFound();
  }

  const normalized: SuratDetail = {
    ...surat,
    tanggal_surat: surat.tanggal_surat
      ? String(surat.tanggal_surat).slice(0, 10)
      : new Date().toISOString().slice(0, 10),
  };

  return <SuratPrintView surat={normalized} />;
}
