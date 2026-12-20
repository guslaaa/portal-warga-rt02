"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";

export interface SuratDetail {
  id: string;
  nomor_surat: string;
  jenis_surat?: string | null;
  nama_warga?: string | null;
  nama_pemohon?: string | null;
  nik?: string | null;
  no_kk?: string | null;
  alamat?: string | null;
  keperluan: string;
  keterangan?: string | null;
  tanggal_surat: string;
  status?: string | null;
}

function formatTanggalIndo(dateStr: string) {
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function SuratPrintView({ surat }: { surat: SuratDetail }) {
  const tanggalIndo = formatTanggalIndo(surat.tanggal_surat);
  const namaLengkap = surat.nama_warga || surat.nama_pemohon || "-";
  const judulSurat = surat.jenis_surat || "Surat Pengantar";

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 print:min-h-0 print:bg-white print:p-0">
      {/* Toolbar (otomatis hilang saat di-print / Save as PDF) */}
      <div className="max-w-[210mm] mx-auto mb-5 flex items-center justify-between gap-3 print:hidden">
        <Link
          href="/admin/surat"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Surat Keluar
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white shadow-sm"
        >
          <Printer className="w-4 h-4" /> Cetak / Simpan PDF
        </button>
      </div>

      {/* Lembar Kertas A4 (pas 1 halaman) */}
      <article className="mx-auto w-full max-w-[210mm] min-h-[297mm] print:min-h-0 bg-white text-black shadow-lg print:shadow-none px-12 py-10 sm:px-16 sm:py-12 print:px-[20mm] print:py-[16mm] font-serif leading-relaxed">
        {/* KOP SURAT */}
        <header className="text-center border-b-4 border-double border-black pb-3 mb-7">
          <p className="text-sm font-bold tracking-wide uppercase">
            Rukun Tetangga 02 / Rukun Warga 05
          </p>
          <p className="text-lg font-extrabold tracking-wider uppercase">
            Kelurahan Bojongsalaman
          </p>
          <p className="text-sm font-bold uppercase">
            Kecamatan Semarang Barat — Kota Semarang
          </p>
          <p className="text-xs italic mt-1">
            Sekretariat: Jl. Puspanjolo Selatan, Bojongsalaman, Semarang Barat, Jawa Tengah
          </p>
        </header>

        {/* JUDUL & NOMOR SURAT */}
        <div className="text-center mb-7">
          <h1 className="text-base font-bold uppercase underline tracking-wider">
            {judulSurat}
          </h1>
          <p className="text-sm mt-1">
            Nomor: <span className="font-semibold">{surat.nomor_surat}</span>
          </p>
        </div>

        {/* PEMBUKA */}
        <p className="text-sm text-justify mb-5 indent-8">
          Yang bertanda tangan di bawah ini, Ketua RT 02 / RW 05 Kelurahan
          Bojongsalaman, Kecamatan Semarang Barat, Kota Semarang, menerangkan
          dengan sesungguhnya bahwa:
        </p>

        {/* DATA WARGA */}
        <table className="w-full text-sm mb-6 ml-4">
          <tbody>
            <tr>
              <td className="w-44 py-1 align-top">Nama Lengkap</td>
              <td className="w-4 py-1 align-top">:</td>
              <td className="py-1 font-bold uppercase">{namaLengkap}</td>
            </tr>
            {surat.nik && (
              <tr>
                <td className="py-1 align-top">NIK</td>
                <td className="py-1 align-top">:</td>
                <td className="py-1">{surat.nik}</td>
              </tr>
            )}
            {surat.no_kk && (
              <tr>
                <td className="py-1 align-top">No. KK</td>
                <td className="py-1 align-top">:</td>
                <td className="py-1">{surat.no_kk}</td>
              </tr>
            )}
            {surat.alamat && (
              <tr>
                <td className="py-1 align-top">Alamat</td>
                <td className="py-1 align-top">:</td>
                <td className="py-1">{surat.alamat}</td>
              </tr>
            )}
            <tr>
              <td className="py-1 align-top">Keperluan</td>
              <td className="py-1 align-top">:</td>
              <td className="py-1 font-semibold">{surat.keperluan}</td>
            </tr>
            {surat.keterangan && (
              <tr>
                <td className="py-1 align-top">Keterangan Lain</td>
                <td className="py-1 align-top">:</td>
                <td className="py-1">{surat.keterangan}</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* PENUTUP */}
        <p className="text-sm text-justify mb-10 indent-8">
          Demikian surat pengantar ini dibuat dengan sebenarnya agar dapat
          dipergunakan sebagaimana mestinya.
        </p>

        {/* TANDA TANGAN RW & RT */}
        <div className="grid grid-cols-2 gap-8 text-sm text-center mb-12">
          <div>
            <p className="mb-1">Mengetahui,</p>
            <p className="font-bold mb-20">Ketua RW 05 Bojongsalaman</p>
            <p className="font-bold underline">( ________________________ )</p>
          </div>

          <div>
            <p className="mb-1">Semarang, {tanggalIndo}</p>
            <p className="font-bold mb-20">Ketua RT 02 / RW 05</p>
            <p className="font-bold underline">( ________________________ )</p>
          </div>
        </div>

        {/* TANDA TANGAN KELURAHAN */}
        <div className="text-sm text-center">
          <p className="mb-1">Mengetahui,</p>
          <p className="font-bold mb-20">Lurah Bojongsalaman</p>
          <p className="font-bold underline">( ________________________ )</p>
          <p className="text-xs mt-1">NIP. ____________________________</p>
        </div>
      </article>

      {/* CSS Khusus Cetak A4 */}
      <style jsx global>{`
        @page {
          size: A4;
          margin: 0;
        }
        @media print {
          html,
          body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
          }
        }
      `}</style>
    </div>
  );
}
