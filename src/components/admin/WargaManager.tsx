"use client";

import React, { useState, useMemo } from "react";
import {
  Plus,
  Search,
  Download,
  Printer,
  Edit2,
  Archive,
  RotateCcw,
  X,
} from "lucide-react";

import WargaExcelImport from "@/components/admin/warga/WargaExcelImport";

export interface WargaRow {
  id: string;
  nama_lengkap: string;
  jenis_kelamin: "Laki-laki" | "Perempuan";
  gang: string;
  no_rumah: string;
  status_hunian: "Tetap" | "Kontrak" | "Kos";
  tahun_lahir: number | null;
  kategori_usia: "Balita" | "Anak/Pelajar" | "Produktif" | "Lansia";
  label_sosial: "Reguler" | "Pra-Sejahtera" | "Disabilitas" | "Sakit Menahun";
  no_wa_darurat: string | null;
  jumlah_anggota_keluarga: number;
  status_aktif: boolean;
  alasan_arsip: string | null;
}

const EMPTY_FORM = {
  nama_lengkap: "",
  jenis_kelamin: "Laki-laki" as "Laki-laki" | "Perempuan",
  gang: "Gang I",
  no_rumah: "",
  status_hunian: "Tetap" as "Tetap" | "Kontrak" | "Kos",
  tahun_lahir: "",
  kategori_usia: "Produktif" as "Balita" | "Anak/Pelajar" | "Produktif" | "Lansia",
  label_sosial: "Reguler" as "Reguler" | "Pra-Sejahtera" | "Disabilitas" | "Sakit Menahun",
  no_wa_darurat: "",
  jumlah_anggota_keluarga: "1",
};

export default function WargaManager({ initialData }: { initialData: WargaRow[] }) {
  const [rows, setRows] = useState<WargaRow[]>(initialData);
  const [tab, setTab] = useState<"aktif" | "arsip">("aktif");
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [filterSosial, setFilterSosial] = useState("Semua");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchTab = async (target: "aktif" | "arsip") => {
    setTab(target);
    setLoading(true);
    try {
      const res = await fetch(`/api/warga?status=${target}`);
      const json = await res.json();
      if (res.ok) setRows(json.data || []);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (row: WargaRow) => {
    setEditingId(row.id);
    setForm({
      nama_lengkap: row.nama_lengkap,
      jenis_kelamin: row.jenis_kelamin,
      gang: row.gang,
      no_rumah: row.no_rumah,
      status_hunian: row.status_hunian,
      tahun_lahir: row.tahun_lahir ? String(row.tahun_lahir) : "",
      kategori_usia: row.kategori_usia,
      label_sosial: row.label_sosial,
      no_wa_darurat: row.no_wa_darurat || "",
      jumlah_anggota_keluarga: String(row.jumlah_anggota_keluarga || 1),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/warga/${editingId}` : "/api/warga";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setModalOpen(false);
        await fetchTab(tab);
      } else {
        const err = await res.json();
        alert(err.message || "Gagal menyimpan data");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleArchive = async (row: WargaRow) => {
    if (row.status_aktif) {
      const alasan = window.prompt(
        `Arsipkan data ${row.nama_lengkap}? Masukkan alasan (misal: Pindah Rumah / Meninggal Dunia):`,
        "Pindah Rumah"
      );
      if (alasan === null) return;
      const res = await fetch(`/api/warga/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status_aktif: false, alasan_arsip: alasan }),
      });
      if (res.ok) await fetchTab(tab);
    } else {
      const ok = window.confirm(`Pulihkan data ${row.nama_lengkap} ke daftar warga aktif?`);
      if (!ok) return;
      const res = await fetch(`/api/warga/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status_aktif: true }),
      });
      if (res.ok) await fetchTab(tab);
    }
  };

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        r.nama_lengkap.toLowerCase().includes(q) ||
        r.gang.toLowerCase().includes(q) ||
        r.no_rumah.toLowerCase().includes(q);
      const matchSosial =
        filterSosial === "Semua" ||
        r.label_sosial === filterSosial ||
        r.kategori_usia === filterSosial ||
        r.status_hunian === filterSosial;
      return matchSearch && matchSosial;
    });
  }, [rows, search, filterSosial]);

  const handleExportCsv = () => {
    const headers = [
      "Nama Lengkap",
      "Gender",
      "Gang",
      "No Rumah",
      "Status Hunian",
      "Tahun Lahir",
      "Kategori Usia",
      "Label Sosial",
      "No WA Darurat",
      "Anggota Keluarga",
    ];
    const csvRows = [
      headers.join(","),
      ...filtered.map((r) =>
        [
          `"${r.nama_lengkap.replace(/"/g, '""')}"`,
          r.jenis_kelamin,
          `"${r.gang}"`,
          `"${r.no_rumah}"`,
          r.status_hunian,
          r.tahun_lahir ?? "",
          r.kategori_usia,
          r.label_sosial,
          `"${r.no_wa_darurat ?? ""}"`,
          r.jumlah_anggota_keluarga,
        ].join(",")
      ),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `data-warga-rt02-${tab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tanggalCetak = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-5">
      {/* KOP SURAT RESMI (Hanya tampil saat Cetak / Save as PDF) */}
      <div
        className="hidden print:block text-center text-black pb-2 mb-4"
        style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
      >
        <p className="text-[14px] font-bold tracking-wider uppercase leading-snug">
          RUKUN TETANGGA 02 / RUKUN WARGA 05
        </p>
        <p className="text-[19px] font-extrabold tracking-wide uppercase leading-snug">
          KELURAHAN BOJONGSALAMAN
        </p>
        <p className="text-[14px] font-bold tracking-wider uppercase leading-snug">
          KECAMATAN SEMARANG BARAT — KOTA SEMARANG
        </p>
        <p className="text-[12px] italic mt-1 text-black">
          Sekretariat: Jl. Puspanjolo Selatan, Bojongsalaman, Semarang Barat, Jawa Tengah
        </p>

        {/* Garis Ganda */}
        <div className="mt-3 space-y-[2.5px]">
          <div className="border-t-[2.5px] border-black w-full" />
          <div className="border-t border-black w-full" />
        </div>

        {/* Judul Laporan */}
        <div className="mt-4 text-center">
          <h2 className="text-[14px] font-bold uppercase tracking-wide underline">
            DAFTAR WARGA {tab === "aktif" ? "AKTIF" : "ARSIP"} RT 02 / RW 05
          </h2>
          <p className="text-[11px] mt-1 font-sans text-slate-700">
            Dicetak pada: {tanggalCetak} • Total Data: {filtered.length} warga
            {filterSosial !== "Semua" ? ` • Filter: ${filterSosial}` : ""}
          </p>
        </div>
      </div>

      {/* Header & Tombol Aksi (Disembunyikan saat Cetak) */}
      <div className="flex flex-col gap-4 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Data Warga RT 02
            </h1>
            <p className="text-sm text-slate-500">
              Kelola data warga aktif, arsip warga pindah, import Excel, dan export laporan.
            </p>
          </div>
          <button
            onClick={openAdd}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white shadow-sm whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" /> Tambah Warga
          </button>
        </div>

        {/* Baris Toolbar Import / Export / Cetak */}
        <div className="flex flex-wrap items-center gap-2">
          <WargaExcelImport onImported={() => fetchTab(tab)} />
          <div className="hidden sm:block h-5 w-px bg-slate-200 mx-1" />
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm whitespace-nowrap"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm whitespace-nowrap"
          >
            <Printer className="w-4 h-4" /> Cetak / PDF
          </button>
        </div>
      </div>

      {/* Tabs & Filter */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 print:hidden">
        <div className="inline-flex bg-slate-100 p-1 rounded-xl self-start">
          <button
            onClick={() => fetchTab("aktif")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              tab === "aktif" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"
            }`}
          >
            Warga Aktif
          </button>
          <button
            onClick={() => fetchTab("arsip")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              tab === "arsip" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            Arsip
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama / gang..."
              className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <select
            value={filterSosial}
            onChange={(e) => setFilterSosial(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700"
          >
            <option value="Semua">Semua Kategori</option>
            <option value="Lansia">Lansia</option>
            <option value="Pra-Sejahtera">Pra-Sejahtera</option>
            <option value="Kontrak">Kontrak</option>
            <option value="Kos">Kos</option>
            <option value="Disabilitas">Disabilitas</option>
            <option value="Sakit Menahun">Sakit Menahun</option>
          </select>
        </div>
      </div>

      {/* Tabel Data Warga */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm print:shadow-none print:rounded-none print:border-black/40">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm print:text-[11px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500 print:bg-slate-100 print:text-black print:border-black/40">
                <th className="py-3 px-4 print:py-2 print:px-2.5">Nama Lengkap</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5">Gang / No</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5">Hunian</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5">Usia</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5">Label Sosial</th>
                <th className="py-3 px-4 print:py-2 print:px-2.5">No WA</th>
                <th className="py-3 px-4 text-right print:hidden">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 print:divide-black/20">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Memuat data...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Tidak ada data warga yang cocok.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-slate-900 print:py-1.5 print:px-2.5 print:text-black">
                      {r.nama_lengkap}
                      {!r.status_aktif && r.alasan_arsip && (
                        <span className="block text-[10px] font-medium text-rose-600">
                          Alasan: {r.alasan_arsip}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap print:py-1.5 print:px-2.5 print:text-black">
                      {r.gang} No. {r.no_rumah}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap print:py-1.5 print:px-2.5 print:text-black">
                      {r.status_hunian}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap print:py-1.5 print:px-2.5 print:text-black">
                      {r.kategori_usia}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap print:py-1.5 print:px-2.5">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full print:px-0 print:bg-transparent print:text-black ${
                          r.label_sosial === "Pra-Sejahtera"
                            ? "bg-indigo-50 text-indigo-700"
                            : r.label_sosial === "Reguler"
                            ? "bg-slate-100 text-slate-600"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {r.label_sosial}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap print:py-1.5 print:px-2.5 print:text-black">
                      {r.no_wa_darurat || (
                        <span className="text-[11px] text-amber-600 font-semibold print:text-black">
                          Belum diisi
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap print:hidden">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEdit(r)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleArchive(r)}
                          className={`p-1.5 rounded-lg ${
                            r.status_aktif
                              ? "hover:bg-rose-50 text-rose-600"
                              : "hover:bg-emerald-50 text-emerald-600"
                          }`}
                          title={r.status_aktif ? "Arsipkan" : "Pulihkan"}
                        >
                          {r.status_aktif ? (
                            <Archive className="w-4 h-4" />
                          ) : (
                            <RotateCcw className="w-4 h-4" />
                          )}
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

      {/* Modal Tambah / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 print:hidden">
          <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingId ? "Edit Data Warga" : "Tambah Data Warga"}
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
                  value={form.nama_lengkap}
                  onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Gang</label>
                  <input
                    required
                    value={form.gang}
                    onChange={(e) => setForm({ ...form, gang: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    No. Rumah
                  </label>
                  <input
                    required
                    value={form.no_rumah}
                    onChange={(e) => setForm({ ...form, no_rumah: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    value={form.jenis_kelamin}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        jenis_kelamin: e.target.value as "Laki-laki" | "Perempuan",
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Status Hunian
                  </label>
                  <select
                    value={form.status_hunian}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status_hunian: e.target.value as "Tetap" | "Kontrak" | "Kos",
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Tetap">Tetap</option>
                    <option value="Kontrak">Kontrak</option>
                    <option value="Kos">Kos</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kategori Usia
                  </label>
                  <select
                    value={form.kategori_usia}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        kategori_usia: e.target.value as WargaRow["kategori_usia"],
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Balita">Balita</option>
                    <option value="Anak/Pelajar">Anak/Pelajar</option>
                    <option value="Produktif">Produktif</option>
                    <option value="Lansia">Lansia</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Label Sosial
                  </label>
                  <select
                    value={form.label_sosial}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        label_sosial: e.target.value as WargaRow["label_sosial"],
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Reguler">Reguler</option>
                    <option value="Pra-Sejahtera">Pra-Sejahtera</option>
                    <option value="Disabilitas">Disabilitas</option>
                    <option value="Sakit Menahun">Sakit Menahun</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    No. WA Darurat
                  </label>
                  <input
                    value={form.no_wa_darurat}
                    onChange={(e) => setForm({ ...form, no_wa_darurat: e.target.value })}
                    placeholder="0812..."
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tahun Lahir
                  </label>
                  <input
                    type="number"
                    value={form.tahun_lahir}
                    onChange={(e) => setForm({ ...form, tahun_lahir: e.target.value })}
                    placeholder="1985"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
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
                  {saving ? "Menyimpan..." : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
