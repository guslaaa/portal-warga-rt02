import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";
import StrukturPengurusManager, {
  StrukturPengurusRow,
} from "@/components/admin/StrukturPengurusManager";

export const dynamic = "force-dynamic";

export default async function StrukturPengurusPage() {
  const user = await getSession();
  if (!user) redirect("/admin/login");

  const data = await query<StrukturPengurusRow>(
    `SELECT * FROM struktur_pengurus ORDER BY urutan ASC, created_at ASC`
  );

  return (
    <AdminShell user={user}>
      <StrukturPengurusManager initialData={data} />
    </AdminShell>
  );
}
