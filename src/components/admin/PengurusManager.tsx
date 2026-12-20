"use client";

import React, { useState } from "react";
import { Plus, UserCheck, UserX, History, X, Shield } from "lucide-react";

export interface PengurusRow {
  id: string;
  nama: string;
  email: string;
  role: "super_admin" | "pengurus";
  jabatan: string | null;
  aktif: boolean;
}

export interface AuditLogRow {
  id: string;
  nama_user: string;
  aksi: string;
  entitas: string;
  keterangan: string;
  created_at: string;
}

const EMPTY_FORM = {
  nama: "",
  jabatan: "Sekretaris RT",
  email: "",
  password: "",
  role: "pengurus" as "pengurus" | "super_admin",
};

export default function PengurusManager({
  initialUsers,
  initialLogs,
  currentUserId,
}: {
  initialUsers: PengurusRow[];
  initialLogs: AuditLogRow[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState<PengurusRow[]>(initialUsers);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const reloadUsers = async () => {
    const res = await fetch("/api/pengurus");
    const json = await res.json();
    if (res.ok) setUsers(json.data || []);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/pengurus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok) {
        setModalOpen(false);
        setForm(EMPTY_FORM);
        await reloadUsers();
      } else {
        alert(json.message || "Gagal menambah akun");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (u: PengurusRow) => {
    const label = u.aktif ? "nonaktifkan" : "aktifkan kembali";
    if (!window.confirm(`Yakin ingin ${label} akun ${u.nama}?`)) return;
    const res = await fetch(`/api/pengurus/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aktif: !u.aktif }),
    });
    if (res.ok) await reloadUsers();
    else {
      const err = await res.json();
      alert(err.message || "Gagal mengubah status");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Pengurus & Log Aktivitas
          </h1>
          <p className="text-sm text-slate-500">
            Kelola akun login Pak RT & Sekretaris serta pantau riwayat perubahan data.
          </p>
        </div>
        <button
          onClick={() => {
            setForm(EMPTY_FORM);
            setModalOpen(true);
          }}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white shadow-sm"
        >
          <Plus className="w-4 h-4" /> Tambah Akun Pengurus
        </button>
      </div>

      {/* Tabel Akun Pengurus */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-extrabold text-slate-900">
            Daftar Akun Terdaftar
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <th className="py-3 px-4">Nama</th>
                <th className="py-3 px-4">Jabatan</th>
                <th className="py-3 px-4">Email Login</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                    {u.nama}
                  </td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                    {u.jabatan || "-"}
                  </td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                    {u.email}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        u.role === "super_admin"
                          ? "bg-indigo-50 text-indigo-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {u.role === "super_admin" ? "Super Admin" : "Pengurus"}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        u.aktif
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {u.aktif ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {u.id !== currentUserId && (
                      <button
                        onClick={() => handleToggleActive(u)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                          u.aktif
                            ? "text-rose-600 hover:bg-rose-50"
                            : "text-emerald-600 hover:bg-emerald-50"
                        }`}
                      >
                        {u.aktif ? (
                          <>
                            <UserX className="w-3.5 h-3.5" /> Nonaktifkan
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5" /> Aktifkan
                          </>
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabel Log Aktivitas */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <History className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-extrabold text-slate-900">
            Riwayat Aktivitas Terbaru (Audit Log)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">Pengurus</th>
                <th className="py-3 px-4">Aksi</th>
                <th className="py-3 px-4">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    Belum ada catatan aktivitas.
                  </td>
                </tr>
              ) : (
                initialLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap text-xs">
                      {log.created_at}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                      {log.nama_user}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {log.aksi}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{log.keterangan}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Akun */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                Tambah Akun Pengurus
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="Misal: Bpk. Syukur"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Jabatan
                </label>
                <input
                  required
                  value={form.jabatan}
                  onChange={(e) => setForm({ ...form, jabatan: e.target.value })}
                  placeholder="Ketua RT / Sekretaris RT"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email untuk Login
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="sekretaris@rt02.local"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Password Sementara
                </label>
                <input
                  type="text"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hak Akses
                </label>
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      role: e.target.value as "pengurus" | "super_admin",
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  <option value="pengurus">Pengurus (RT / Sekretaris)</option>
                  <option value="super_admin">Super Admin (IT)</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Buat Akun"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
