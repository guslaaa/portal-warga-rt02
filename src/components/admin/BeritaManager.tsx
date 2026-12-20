"use client";

import React, { useState } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Upload,
  Newspaper,
  Loader2,
  Star,
  Calendar,
  MapPin,
  Images,
} from "lucide-react";

export interface BeritaRow {
  id: string;
  judul: string;
  slug: string;
  ringkasan: string;
  isi_lengkap?: string | null;
  tanggal_kegiatan: string;
  lokasi?: string | null;
  foto_url?: string | null;
  galeri_urls?: string[] | null;
  status: "draft" | "tayang";
  tampil_hero?: boolean;
}

const EMPTY_FORM = {
  judul: "",
  ringkasan: "",
  isi_lengkap: "",
  tanggal_kegiatan: new Date().toISOString().slice(0, 10),
  lokasi: "",
  foto_url: "",
  galeri_urls: [] as string[],
  status: "tayang" as "draft" | "tayang",
  tampil_hero: false,
};

export default function BeritaManager({
  initialData,
}: {
  initialData: BeritaRow[];
}) {
  const [rows, setRows] = useState<BeritaRow[]>(initialData);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGaleri, setUploadingGaleri] = useState(false);

  const reload = async () => {
    const res = await fetch("/api/berita");
    if (!res.ok) return;
    const json = await res.json();
    setRows(json.data || []);
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      tanggal_kegiatan: new Date().toISOString().slice(0, 10),
      galeri_urls: [],
    });
    setModalOpen(true);
  };

  const openEdit = (row: BeritaRow) => {
    setEditingId(row.id);
    setForm({
      judul: row.judul || "",
      ringkasan: row.ringkasan || "",
      isi_lengkap: row.isi_lengkap || "",
      tanggal_kegiatan: String(row.tanggal_kegiatan).slice(0, 10),
      lokasi: row.lokasi || "",
      foto_url: row.foto_url || "",
      galeri_urls: Array.isArray(row.galeri_urls) ? row.galeri_urls : [],
      status: row.status === "tayang" ? "tayang" : "draft",
      tampil_hero: Boolean(row.tampil_hero),
    });
    setModalOpen(true);
  };

  const uploadSingleFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: fd,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json.message || `Gagal upload foto (HTTP ${res.status}).`);
    }
    return json.url || json.data?.url || null;
  };

  const handleUploadFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingCover(true);
    try {
      const uploadedUrl = await uploadSingleFile(file);
      if (!uploadedUrl) {
        alert("Upload berhasil, tetapi server tidak mengembalikan URL foto.");
        return;
      }
      setForm((prev) => ({ ...prev, foto_url: uploadedUrl }));
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan jaringan saat upload foto."
      );
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  };

  const handleUploadGaleri = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingGaleri(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const url = await uploadSingleFile(file);
        if (url) uploaded.push(url);
      }
      if (uploaded.length > 0) {
        setForm((prev) => ({
          ...prev,
          galeri_urls: [...prev.galeri_urls, ...uploaded],
        }));
      }
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Sebagian atau semua foto galeri gagal diupload."
      );
    } finally {
      setUploadingGaleri(false);
      e.target.value = "";
    }
  };

  const removeGaleriItem = (indexToRemove: number) => {
    setForm((prev) => ({
      ...prev,
      galeri_urls: prev.galeri_urls.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/berita/${editingId}` : "/api/berita";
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
        alert(err.message || `Gagal menyimpan berita (HTTP ${res.status}).`);
      }
    } catch {
      alert("Terjadi kesalahan jaringan saat menyimpan berita.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: BeritaRow) => {
    if (!window.confirm(`Hapus berita "${row.judul}"?`)) return;
    const res = await fetch(`/api/berita/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      await reload();
    } else {
      alert(`Gagal menghapus berita (HTTP ${res.status}).`);
    }
  };

  const isUploading = uploadingCover || uploadingGaleri;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Berita &amp; Kegiatan
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Kelola berita warga, galeri dokumentasi, dan kegiatan di Hero Slider.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white shadow-sm whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Tambah Berita
        </button>
      </div>

      {/* Daftar Berita */}
      {rows.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-slate-400 dark:text-slate-500">
          <Newspaper className="w-8 h-8 mx-auto mb-2 opacity-50" />
          Belum ada berita atau kegiatan.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rows.map((row) => {
            const totalFoto =
              (row.foto_url ? 1 : 0) +
              (Array.isArray(row.galeri_urls) ? row.galeri_urls.length : 0);

            return (
              <div
                key={row.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col"
              >
                <div className="h-40 bg-slate-100 dark:bg-slate-800 relative flex items-center justify-center">
                  {row.foto_url ? (
                    <img
                      src={row.foto_url}
                      alt={row.judul}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Newspaper className="w-8 h-8 text-slate-400" />
                  )}

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm ${
                        row.status === "tayang"
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-700 text-slate-100"
                      }`}
                    >
                      {row.status === "tayang" ? "Tayang" : "Draft"}
                    </span>

                    {row.tampil_hero && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 shadow-sm">
                        <Star className="w-3 h-3 fill-slate-950" />
                        Hero
                      </span>
                    )}
                  </div>

                  {totalFoto > 1 && (
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900/75 text-white backdrop-blur-sm">
                      <Images className="w-3 h-3" />
                      {totalFoto} foto
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {String(row.tanggal_kegiatan).slice(0, 10)}
                    </span>
                    {row.lokasi && (
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5" />
                        {row.lokasi}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2">
                    {row.judul}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {row.ringkasan}
                  </p>

                  <div className="pt-3 mt-auto border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-1">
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
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {editingId ? "Edit Berita / Kegiatan" : "Tambah Berita / Kegiatan"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-sm">
              {/* Upload Foto Sampul Utama */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Foto Sampul Utama (Kartu &amp; Hero Slider)
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-24 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center">
                    {form.foto_url ? (
                      <img
                        src={form.foto_url}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Newspaper className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                      {uploadingCover ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Mengupload...
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          Upload Foto Utama
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadFoto}
                        disabled={isUploading}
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
              </div>

              {/* Upload Galeri Multi-Foto */}
              <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                      Foto Galeri Tambahan (Opsional)
                    </label>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Bisa pilih lebih dari 1 foto sekaligus untuk dokumentasi.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white cursor-pointer shrink-0">
                    {uploadingGaleri ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Upload...
                      </>
                    ) : (
                      <>
                        <Images className="w-3.5 h-3.5" />
                        + Tambah Foto
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleUploadGaleri}
                      disabled={isUploading}
                      className="hidden"
                    />
                  </label>
                </div>

                {form.galeri_urls.length > 0 && (
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 pt-2">
                    {form.galeri_urls.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative group aspect-square rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-700 border border-slate-300 dark:border-slate-600"
                      >
                        <img
                          src={url}
                          alt={`Galeri ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeGaleriItem(idx)}
                          aria-label="Hapus foto galeri"
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-90 hover:opacity-100 shadow-sm"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Judul
                </label>
                <input
                  required
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  placeholder="Contoh: Kerja Bakti Lingkungan & Fogging Nyamuk DBD"
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Kegiatan
                  </label>
                  <input
                    type="date"
                    required
                    value={form.tanggal_kegiatan}
                    onChange={(e) =>
                      setForm({ ...form, tanggal_kegiatan: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as "draft" | "tayang",
                      })
                    }
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                  >
                    <option value="tayang">Tayang</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Lokasi Kegiatan (opsional)
                </label>
                <input
                  value={form.lokasi}
                  onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
                  placeholder="Contoh: Lingkungan RT 02 / RW 05"
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Ringkasan Singkat
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.ringkasan}
                  onChange={(e) =>
                    setForm({ ...form, ringkasan: e.target.value })
                  }
                  placeholder="Ringkasan singkat yang akan tampil di kartu & Hero Slider..."
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Isi Lengkap (opsional)
                </label>
                <textarea
                  rows={4}
                  value={form.isi_lengkap}
                  onChange={(e) =>
                    setForm({ ...form, isi_lengkap: e.target.value })
                  }
                  placeholder="Detail lengkap berita atau kegiatan..."
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 text-xs font-bold text-amber-900 dark:text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.tampil_hero}
                  onChange={(e) =>
                    setForm({ ...form, tampil_hero: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-emerald-600"
                />
                <span>
                  Tampilkan di Hero Slider Halaman Depan
                  <span className="block font-normal text-[11px] opacity-80">
                    Pastikan status berita &quot;Tayang&quot; agar muncul di banner utama.
                  </span>
                </span>
              </label>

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
                  disabled={saving || isUploading}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Berita"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
