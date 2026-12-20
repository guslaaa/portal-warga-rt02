"use client";

import React, { useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Download, Upload, Loader2 } from "lucide-react";

export default function WargaExcelImport({
  onImported,
}: {
  onImported: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  const handleDownloadTemplate = () => {
    const sampleData = [
      {
        nama_lengkap: "Budi Santoso",
        nik: "3374010101850001",
        no_kk: "3374010101000001",
        alamat: "Jl. Puspanjolo Selatan No. 12",
        tgl_lahir: "1985-01-01",
        no_wa: "081234567890",
        status_tinggal: "Tetap",
        kategori_sosial: "Umum",
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    worksheet["!cols"] = [
      { wch: 24 },
      { wch: 20 },
      { wch: 20 },
      { wch: 32 },
      { wch: 14 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "DataWarga");
    XLSX.writeFile(workbook, "Template_Data_Warga_RT02.xlsx");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/warga/import", {
        method: "POST",
        body: formData,
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        alert(
          `Gagal mengimport Excel (HTTP ${res.status}). Pastikan file src/app/api/warga/import/route.ts sudah tersedia.`
        );
        return;
      }

      const json = await res.json();
      if (res.ok) {
        alert(json.message || "Import Excel berhasil!");
        onImported();
      } else {
        alert(json.message || "Gagal mengimport file Excel.");
      }
    } catch {
      alert("Terjadi kesalahan saat mengunggah file Excel.");
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

   return (
    <div className="inline-flex items-center gap-2 flex-wrap">
      <button
        type="button"
        onClick={handleDownloadTemplate}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm transition-colors whitespace-nowrap"
      >
        <Download className="w-4 h-4 text-emerald-600" />
        Template Excel
      </button>

      <button
        type="button"
        disabled={importing}
        onClick={() => fileRef.current?.click()}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white shadow-sm transition-colors disabled:opacity-60 whitespace-nowrap"
      >
        {importing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Mengimport...
          </>
        ) : (
          <>
            <Upload className="w-4 h-4" />
            Import Excel
          </>
        )}
      </button>

      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}

