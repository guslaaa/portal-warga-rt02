import { redirect } from "next/navigation";
import Link from "next/link";
import { Users, HeartHandshake, Home, FileWarning, ArrowRight } from "lucide-react";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getSession();
  if (!user) {
    redirect("/admin/login");
  }

  const [stats] = await query<{
    total_warga: string;
    total_lansia: string;
    total_pra_sejahtera: string;
    total_kontrak: string;
    belum_wa: string;
  }>(`
    SELECT
      COUNT(*) AS total_warga,
      COUNT(*) FILTER (WHERE kategori_usia = 'Lansia') AS total_lansia,
      COUNT(*) FILTER (WHERE label_sosial = 'Pra-Sejahtera') AS total_pra_sejahtera,
      COUNT(*) FILTER (WHERE status_hunian IN ('Kontrak', 'Kos')) AS total_kontrak,
      COUNT(*) FILTER (WHERE no_wa_darurat IS NULL OR TRIM(no_wa_darurat) = '') AS belum_wa
    FROM warga
    WHERE status_aktif = true
  `);

  const byUsia = await query<{ kategori_usia: string; jumlah: string }>(`
    SELECT kategori_usia, COUNT(*) AS jumlah
    FROM warga
    WHERE status_aktif = true
    GROUP BY kategori_usia
    ORDER BY jumlah DESC
  `);

  const byGang = await query<{ gang: string; jumlah: string }>(`
    SELECT gang, COUNT(*) AS jumlah
    FROM warga
    WHERE status_aktif = true
    GROUP BY gang
    ORDER BY gang ASC
  `);

  const totalWarga = Number(stats?.total_warga || 0);
  const totalLansia = Number(stats?.total_lansia || 0);
  const totalPraSejahtera = Number(stats?.total_pra_sejahtera || 0);
  const totalKontrak = Number(stats?.total_kontrak || 0);
  const belumWa = Number(stats?.belum_wa || 0);

  return (
    <AdminShell user={user}>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Halo, {user.nama}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Ringkasan data warga aktif RT 02 / RW 05 langsung dari PostgreSQL.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Total Warga Aktif</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
            {totalWarga}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Warga Lansia</span>
            <HeartHandshake className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-3xl font-extrabold text-amber-700 tabular-nums">
            {totalLansia}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Pra-Sejahtera</span>
            <FileWarning className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-3xl font-extrabold text-indigo-700 tabular-nums">
            {totalPraSejahtera}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Kontrak / Kos</span>
            <Home className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
            {totalKontrak}
          </p>
        </div>
      </div>

      {/* Grafik Batang Sederhana & Sebaran Wilayah */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900 mb-4">
            Sebaran Kategori Usia
          </h2>
          <div className="space-y-4">
            {byUsia.map((row) => {
              const count = Number(row.jumlah);
              const pct = totalWarga > 0 ? Math.round((count / totalWarga) * 100) : 0;
              return (
                <div key={row.kategori_usia}>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                    <span>{row.kategori_usia}</span>
                    <span>
                      {count} jiwa ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900 mb-4">
            Sebaran Warga per Gang
          </h2>
          <div className="space-y-4">
            {byGang.map((row) => {
              const count = Number(row.jumlah);
              const pct = totalWarga > 0 ? Math.round((count / totalWarga) * 100) : 0;
              return (
                <div key={row.gang}>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                    <span>{row.gang}</span>
                    <span>
                      {count} jiwa ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-800 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Alert Kelengkapan Data */}
      {belumWa > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-amber-900">
            Ada <strong>{belumWa} data warga</strong> yang belum memiliki nomor WhatsApp darurat.
          </p>
          <Link
            href="/admin/warga"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 hover:text-amber-700 whitespace-nowrap"
          >
            Lengkapi Data <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </AdminShell>
  );
}
