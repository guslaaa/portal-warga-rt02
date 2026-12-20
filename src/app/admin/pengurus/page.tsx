import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import AdminShell from "@/components/admin/AdminShell";
import PengurusManager, {
  PengurusRow,
  AuditLogRow,
} from "@/components/admin/PengurusManager";

export const dynamic = "force-dynamic";

export default async function AdminPengurusPage() {
  const user = await getSession();
  if (!user) {
    redirect("/admin/login");
  }
  if (user.role !== "super_admin") {
    redirect("/admin");
  }

  const users = await query<PengurusRow>(`
    SELECT id, nama, email, role, jabatan, aktif
    FROM users
    ORDER BY created_at ASC
  `);

  const logs = await query<AuditLogRow>(`
    SELECT id, nama_user, aksi, entitas, keterangan,
           to_char(created_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD HH24:MI') AS created_at
    FROM audit_logs
    ORDER BY created_at DESC
    LIMIT 50
  `);

  return (
    <AdminShell user={user}>
      <PengurusManager
        initialUsers={users}
        initialLogs={logs}
        currentUserId={user.id}
      />
    </AdminShell>
  );
}
