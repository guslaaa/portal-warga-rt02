"use client";

import React, { useState } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Upload,
  UserCheck,
  Loader2,
} from "lucide-react";

export interface StrukturPengurusRow {
  id: string;
  nama: string;
  jabatan: string;
  no_wa?: string | null;
  keterangan?: string | null;
  foto_url?: string | null;
  urutan: number;
  aktif: boolean;
}

const EMPTY_FORM = {
  nama: "",
  jabatan: "",
  no_wa: "",
  keterangan: "",
  foto_url: "",
  urutan: 0,
  aktif: true,
};

export default function StrukturPengurusManager({
  initialData,
}: {
  initialData: StrukturPengurusRow[];
}) {
  const [rows, setRows] = useState<StrukturPengurusRow[]>(initialData);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const reload = async () => {
    const res = await fetch("/api/struktur-pengurus");
    if (!res.ok) return;
    const json = await res.json();
    setRows(json.data || []);
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      urutan: rows.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (row: StrukturPengurusRow) => {
    setEditingId(row.id);
    setForm({
      nama: row.nama || "",
      jabatan: row.jabatan || "",
      no_wa: row.no_wa || "",
      keterangan: row.keterangan || "",
      foto_url: row.foto_url || "",
      urutan: row.urutan ?? 0,
      aktif: row.aktif ?? true,
    });
    setModalOpen(true);
  };

  const handleUploadFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(json.message || `Gagal upload foto (HTTP ${res.status}).`);
        return;
      }

      const uploadedUrl = json.url || json.data?.url || "";
      if (!uploadedUrl) {
        alert("Upload berhasil, tetapi server tidak mengembalikan URL foto.");
        return;
      }

      setForm((prev) => ({ ...prev, foto_url: uploadedUrl }));
    } catch {
      alert("Terjadi kesalahan jaringan saat upload foto.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId
        ? `/api/struktur-pengurus/${editingId}`
        : "/api/struktur-pengurus";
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
        const err = await res.json().catch(() => ({}));
        alert(err.message || `Gagal menyimpan data (HTTP ${res.status}).`);
      }
    } catch {
      alert("Terjadi kesalahan jaringan saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: StrukturPengurusRow) => {
    if (!window.confirm(`Hapus "${row.nama}" (${row.jabatan})?`)) return;
    const res = await fetch(`/api/struktur-pengurus/${row.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await reload();
    } else {
      alert(`Gagal menghapus data (HTTP ${res.status}).`);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Struktur Pengurus RT
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Kelola nama, jabatan, nomor WA, dan foto pengurus langsung dari panel admin.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white shadow-sm whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Tambah Pengurus
        </button>
      </div>

      {/* Grid Kartu Pengurus */}
      {rows.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-slate-400 dark:text-slate-500">
          <UserCheck className="w-8 h-8 mx-auto mb-2 opacity-50" />
          Belum ada data struktur pengurus RT.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rows.map((row) => (
            <div
              key={row.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                  {row.foto_url ? (
                    <img
                      src={row.foto_url}
                      alt={row.nama}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserCheck className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      #{row.urutan}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        row.aktif
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300"
                      }`}
                    >
                      {row.aktif ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate mt-1">
                    {row.nama}
                  </h3>
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                    {row.jabatan}
                  </p>
                </div>
              </div>

              {(row.no_wa || row.keterangan) && (
                <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                  {row.no_wa && <p>WA: {row.no_wa}</p>}
                  {row.keterangan && (
                    <p className="line-clamp-2">{row.keterangan}</p>
                  )}
                </div>
              )}

              <div className="pt-2 mt-auto border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-1">
                <button
                  onClick={() => openEdit(row)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(row)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {editingId ? "Edit Pengurus RT" : "Tambah Pengurus RT"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-sm">
              {/* Preview + Upload Foto */}
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center">
                  {form.foto_url ? (
                    <img
                      src={form.foto_url}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserCheck className="w-7 h-7 text-slate-400" />
                  )}
                </div>
                <div className="space-y-2 flex-1">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Mengupload...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        Upload Foto
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadFoto}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                  <input
                    value={form.foto_url}
                    onChange={(e) =>
                      setForm({ ...form, foto_url: e.target.value })
                    }
                    placeholder="Atau tempel URL foto (/uploads/...)"
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Lengkap
                </label>
                <input
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="Contoh: H. Budi Santoso"
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Jabatan
                  </label>
                  <input
                    required
                    value={form.jabatan}
                    onChange={(e) =>
                      setForm({ ...form, jabatan: e.target.value })
                    }
                    placeholder="Contoh: Ketua RT 02"
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    No. WA (opsional)
                  </label>
                  <input
                    value={form.no_wa}
                    onChange={(e) =>
                      setForm({ ...form, no_wa: e.target.value })
                    }
                    placeholder="0812..."
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Keterangan (opsional)
                </label>
                <textarea
                  rows={2}
                  value={form.keterangan}
                  onChange={(e) =>
                    setForm({ ...form, keterangan: e.target.value })
                  }
                  placeholder="Contoh: Periode 2025 - 2028"
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    value={form.urutan}
                    onChange={(e) =>
                      setForm({ ...form, urutan: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 mt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.aktif}
                    onChange={(e) =>
                      setForm({ ...form, aktif: e.target.checked })
                    }
                    className="w-4 h-4 rounded accent-emerald-600"
                  />
                  Tampilkan di Portal Publik
                </label>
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
                  disabled={saving || uploading}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Pengurus"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
