"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Printer,
  Edit2,
  Trash2,
  X,
  FileText,
} from "lucide-react";

export interface SuratRow {
  id: string;
  nomor_surat: string;
  nama_pemohon: string;
  nik?: string | null;
  no_kk?: string | null;
  alamat?: string | null;
  keperluan: string;
  keterangan?: string | null;
  tanggal_surat: string;
  status?: string | null;
}

const EMPTY_FORM = {
  nomor_surat: "",
  nama_pemohon: "",
  nik: "",
  no_kk: "",
  alamat: "",
  keperluan: "",
  keterangan: "",
  tanggal_surat: new Date().toISOString().slice(0, 10),
  status: "Selesai",
};

export default function SuratManager({
  initialData,
}: {
  initialData: SuratRow[];
}) {
  const [rows, setRows] = useState<SuratRow[]>(initialData);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const reload = async () => {
    const res = await fetch("/api/surat");
    if (!res.ok) return;
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) return;
    const json = await res.json();
    setRows(json.data || []);
  };

  const openAdd = () => {
    setEditingId(null);
    const now = new Date();
    const bulanRomawi = [
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
      "VII",
      "VIII",
      "IX",
      "X",
      "XI",
      "XII",
    ][now.getMonth()];
    const urutan = String(rows.length + 1).padStart(3, "0");

    setForm({
      ...EMPTY_FORM,
      nomor_surat: `${urutan}/RT02-RW05/${bulanRomawi}/${now.getFullYear()}`,
      tanggal_surat: now.toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEdit = (row: SuratRow) => {
    setEditingId(row.id);
    setForm({
      nomor_surat: row.nomor_surat || "",
      nama_pemohon: row.nama_pemohon || "",
      nik: row.nik || "",
      no_kk: row.no_kk || "",
      alamat: row.alamat || "",
      keperluan: row.keperluan || "",
      keterangan: row.keterangan || "",
      tanggal_surat: row.tanggal_surat
        ? String(row.tanggal_surat).slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      status: row.status || "Selesai",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/surat/${editingId}` : "/api/surat";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setModalOpen(false);
        await reload();
      } else {
        const contentType = res.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const err = await res.json();
          alert(err.message || "Gagal menyimpan surat");
        } else {
          alert(`Gagal menyimpan surat (HTTP ${res.status}).`);
        }
      }
    } catch {
      alert("Terjadi kesalahan jaringan saat menyimpan surat.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: SuratRow) => {
    if (
      !window.confirm(
        `Hapus arsip surat "${row.nomor_surat}" atas nama ${row.nama_pemohon}?`
      )
    ) {
      return;
    }

    const res = await fetch(`/api/surat/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      await reload();
    } else {
      alert(`Gagal menghapus surat (HTTP ${res.status}).`);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return rows.filter(
      (r) =>
        !q ||
        r.nomor_surat?.toLowerCase().includes(q) ||
        r.nama_pemohon?.toLowerCase().includes(q) ||
        r.keperluan?.toLowerCase().includes(q)
    );
  }, [rows, search]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Surat Keluar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Buat surat pengantar RT resmi dan cetak/simpan sebagai PDF untuk warga.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white shadow-sm whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Buat Surat Baru
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor surat / nama / keperluan..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Total: {filtered.length} surat
        </p>
      </div>

      {/* Tabel Surat Keluar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">No. Surat</th>
                <th className="py-3 px-4">Nama Pemohon</th>
                <th className="py-3 px-4">Keperluan</th>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-slate-400 dark:text-slate-500"
                  >
                    <FileText className="w-6 h-6 mx-auto mb-2 opacity-50" />
                    Belum ada data surat keluar.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {row.nomor_surat}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-100">
                      {row.nama_pemohon}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {row.keperluan}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {row.tanggal_surat
                        ? String(row.tanggal_surat).slice(0, 10)
                        : "-"}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                        {row.status || "Selesai"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/admin/surat/${row.id}/cetak`}
                          className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          title="Cetak / Simpan PDF"
                        >
                          <Printer className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => openEdit(row)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(row)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/15 text-rose-600 dark:text-rose-400"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Surat */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {editingId ? "Edit Surat Keluar" : "Buat Surat Pengantar Baru"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nomor Surat
                  </label>
                  <input
                    required
                    value={form.nomor_surat}
                    onChange={(e) =>
                      setForm({ ...form, nomor_surat: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Surat
                  </label>
                  <input
                    type="date"
                    required
                    value={form.tanggal_surat}
                    onChange={(e) =>
                      setForm({ ...form, tanggal_surat: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Lengkap Pemohon
                </label>
                <input
                  required
                  value={form.nama_pemohon}
                  onChange={(e) =>
                    setForm({ ...form, nama_pemohon: e.target.value })
                  }
                  placeholder="Contoh: Budi Santoso"
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    NIK (opsional)
                  </label>
                  <input
                    value={form.nik}
                    onChange={(e) => setForm({ ...form, nik: e.target.value })}
                    placeholder="3374..."
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    No. KK (opsional)
                  </label>
                  <input
                    value={form.no_kk}
                    onChange={(e) => setForm({ ...form, no_kk: e.target.value })}
                    placeholder="3374..."
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Alamat (opsional)
                </label>
                <input
                  value={form.alamat}
                  onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                  placeholder="Jl. Puspanjolo Selatan No. ..."
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Keperluan Surat
                </label>
                <input
                  required
                  value={form.keperluan}
                  onChange={(e) =>
                    setForm({ ...form, keperluan: e.target.value })
                  }
                  placeholder="Contoh: Pengantar SKCK / Pembuatan KTP / Domisili"
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Keterangan Tambahan (opsional)
                </label>
                <textarea
                  rows={2}
                  value={form.keterangan}
                  onChange={(e) =>
                    setForm({ ...form, keterangan: e.target.value })
                  }
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Surat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
