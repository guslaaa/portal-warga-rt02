"use client";

import React, { useState, useMemo } from "react";
import {
  Wallet,
  Coins,
  RefreshCw,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  CalendarClock,
  Users,
  MapPin,
} from "lucide-react";
import { KasRecord, JimpitanRecord, JimpitanScheduleItem } from "@/types/portal";
import { fetchFinanceFromSheets, formatRupiah } from "@/lib/sheetsFetcher";
import Reveal from "./Reveal";

interface Props {
  initialKas: KasRecord[];
  initialJimpitan: JimpitanRecord[];
  initialJadwalJimpitan: JimpitanScheduleItem[];
  initialIsLive: boolean;
  initialSyncedAt: string;
}

const BULAN_SINGKAT_ID = [
  "jan",
  "feb",
  "mar",
  "apr",
  "mei",
  "jun",
  "jul",
  "agu",
  "sep",
  "okt",
  "nov",
  "des",
];

function parseIndoDate(dateStr: string): Date | null {
  const parts = dateStr.trim().toLowerCase().split(/\s+/);
  if (parts.length < 3) return null;
  const day = parseInt(parts[0], 10);
  const monthIdx = BULAN_SINGKAT_ID.findIndex((m) => parts[1].startsWith(m));
  const year = parseInt(parts[2], 10);
  if (Number.isNaN(day) || monthIdx === -1 || Number.isNaN(year)) return null;
  return new Date(year, monthIdx, day);
}

export default function FinanceDashboard({
  initialKas,
  initialJimpitan,
  initialJadwalJimpitan,
  initialIsLive,
  initialSyncedAt,
}: Props) {
  const [kasData, setKasData] = useState<KasRecord[]>(initialKas);
  const [jimpitanData, setJimpitanData] = useState<JimpitanRecord[]>(initialJimpitan);
  const [jadwalData, setJadwalData] = useState<JimpitanScheduleItem[]>(initialJadwalJimpitan);
  const [isLive, setIsLive] = useState<boolean>(initialIsLive);
  const [syncedAt, setSyncedAt] = useState<string>(initialSyncedAt);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<"kas" | "jimpitan" | "jadwal">("kas");
  const [selectedMonth, setSelectedMonth] = useState<string>("Semua");
  const [typeFilter, setTypeFilter] = useState<"Semua" | "Pemasukan" | "Pengeluaran">("Semua");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const fresh = await fetchFinanceFromSheets();
      setKasData(fresh.kasData);
      setJimpitanData(fresh.jimpitanData);
      setJadwalData(fresh.jadwalJimpitanData);
      setIsLive(fresh.isLiveSheet);
      setSyncedAt(fresh.lastSynced);
    } finally {
      setIsSyncing(false);
    }
  };

  // Deteksi petugas yang bertugas hari ini atau jadwal terdekat berikutnya
  const activeDuty = useMemo(() => {
    if (!jadwalData.length) return null;
    const now = new Date();
    const todayZero = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    const withParsed = jadwalData.map((item) => {
      const parsed = parseIndoDate(item.tanggal);
      return {
        ...item,
        ts: parsed ? parsed.getTime() : null,
      };
    });

    // 1. Cek apakah ada jadwal persis hari ini
    const exactToday = withParsed.find((i) => i.ts === todayZero);
    if (exactToday) {
      return { item: exactToday, isToday: true };
    }

    // 2. Jika tidak ada hari ini, cari jadwal terdekat yang akan datang
    const upcoming = withParsed
      .filter((i) => i.ts !== null && i.ts > todayZero)
      .sort((a, b) => (a.ts! - b.ts!));
    if (upcoming.length > 0) {
      return { item: upcoming[0], isToday: false };
    }

    // 3. Fallback ke baris pertama
    return { item: withParsed[0], isToday: false };
  }, [jadwalData]);

  // Ringkasan Utama Kas RT
  const kasSummary = useMemo(() => {
    const totalMasuk = kasData
      .filter((d) => d.jenis === "Pemasukan")
      .reduce((acc, cur) => acc + cur.nominal, 0);
    const totalKeluar = kasData
      .filter((d) => d.jenis === "Pengeluaran")
      .reduce((acc, cur) => acc + cur.nominal, 0);
    return {
      totalMasuk,
      totalKeluar,
      saldoAkhir: totalMasuk - totalKeluar,
    };
  }, [kasData]);

  // Ringkasan Uang Jimpitan
  const jimpitanSummary = useMemo(() => {
    const totalJimpitan = jimpitanData.reduce((acc, cur) => acc + cur.nominal, 0);
    const latestPeriode = jimpitanData[0]?.periode || "-";
    return { totalJimpitan, latestPeriode };
  }, [jimpitanData]);

  const monthOptions = useMemo(() => {
    const unique = Array.from(new Set(kasData.map((d) => d.bulan).filter(Boolean)));
    return ["Semua", ...unique];
  }, [kasData]);

  const filteredKas = useMemo(() => {
    return kasData.filter((item) => {
      const matchMonth = selectedMonth === "Semua" || item.bulan === selectedMonth;
      const matchType = typeFilter === "Semua" || item.jenis === typeFilter;
      const matchQuery =
        searchQuery.trim() === "" ||
        item.uraian.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.kategori.toLowerCase().includes(searchQuery.toLowerCase());
      return matchMonth && matchType && matchQuery;
    });
  }, [kasData, selectedMonth, typeFilter, searchQuery]);

  const filteredTotals = useMemo(() => {
    const masuk = filteredKas
      .filter((d) => d.jenis === "Pemasukan")
      .reduce((acc, cur) => acc + cur.nominal, 0);
    const keluar = filteredKas
      .filter((d) => d.jenis === "Pengeluaran")
      .reduce((acc, cur) => acc + cur.nominal, 0);
    return { masuk, keluar, net: masuk - keluar };
  }, [filteredKas]);

  const filteredJimpitan = useMemo(() => {
    if (searchQuery.trim() === "") return jimpitanData;
    const q = searchQuery.toLowerCase();
    return jimpitanData.filter(
      (item) =>
        item.periode.toLowerCase().includes(q) ||
        item.wilayah.toLowerCase().includes(q) ||
        item.petugas.toLowerCase().includes(q)
    );
  }, [jimpitanData, searchQuery]);

  const filteredJadwal = useMemo(() => {
    if (searchQuery.trim() === "") return jadwalData;
    const q = searchQuery.toLowerCase();
    return jadwalData.filter(
      (item) =>
        item.tanggal.toLowerCase().includes(q) ||
        item.hari.toLowerCase().includes(q) ||
        item.petugas.toLowerCase().includes(q) ||
        item.wilayah.toLowerCase().includes(q)
    );
  }, [jadwalData, searchQuery]);

  return (
    <section id="keuangan" className="py-16 sm:py-20 bg-white border-y border-slate-200/80 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header + Status Sinkronisasi */}
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                TRANSPARANSI & AKUNTABILITAS
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Laporan Keuangan & Jadwal Jimpitan
              </h2>
              <p className="text-sm text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                <span>Terhubung dengan Google Sheets Bendahara RT 02 / RW 05</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isLive ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                    }`}
                  />
                  {isLive ? "Live Spreadsheet" : "Mode Simulasi CSV"} • Update: {syncedAt}
                </span>
              </p>
            </div>

            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="self-start md:self-auto inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
              {isSyncing ? "Menyinkronkan..." : "Sync Spreadsheet"}
            </button>
          </div>
        </Reveal>

        {/* Banner Sorotan Petugas Ambil Jimpitan Hari Ini / Terdekat */}
        {activeDuty && (
          <Reveal delay={40}>
            <div className="mb-8 rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-600 to-teal-700 p-5 sm:p-6 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-emerald-50 text-xs font-bold px-3 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
                  {activeDuty.isToday
                    ? `JADWAL AMBIL JIMPITAN HARI INI (${activeDuty.item.hari.toUpperCase()}, ${activeDuty.item.tanggal})`
                    : `JADWAL AMBIL JIMPITAN TERDEKAT (${activeDuty.item.hari.toUpperCase()}, ${activeDuty.item.tanggal})`}
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2 pt-0.5">
                  <Users className="w-5 h-5 text-emerald-200 shrink-0" />
                  <span>Petugas: {activeDuty.item.petugas}</span>
                </h3>
                <p className="text-xs sm:text-sm text-emerald-100 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-200 shrink-0" />
                  <span>
                    {activeDuty.item.regu} • Wilayah: <strong>{activeDuty.item.wilayah}</strong>
                  </span>
                </p>
              </div>

              <button
                onClick={() => setActiveTab("jadwal")}
                className="self-start lg:self-center inline-flex items-center gap-2 bg-white text-emerald-800 hover:bg-emerald-50 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition-colors shrink-0"
              >
                <CalendarClock className="w-4 h-4" />
                Lihat Semua Jadwal Jimpitan
              </button>
            </div>
          </Reveal>
        )}

        {/* 2 Kartu Ringkasan Utama */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          <Reveal delay={60}>
            <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-7 shadow-md flex flex-col justify-between gap-5 h-full">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/15 px-3 py-1 rounded-full">
                    <Wallet className="w-3.5 h-3.5" />
                    Kas Utama RT 02
                  </span>
                  <p className="text-slate-400 text-xs sm:text-sm mt-3">Saldo Kas Tersedia</p>
                  <p className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-0.5 tabular-nums">
                    {formatRupiah(kasSummary.saldoAkhir)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
                <div>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1">
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                    Total Pemasukan
                  </p>
                  <p className="text-sm sm:text-base font-bold text-emerald-400 mt-0.5 tabular-nums">
                    {formatRupiah(kasSummary.totalMasuk)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1">
                    <ArrowDownRight className="w-3.5 h-3.5 text-rose-400" />
                    Total Pengeluaran
                  </p>
                  <p className="text-sm sm:text-base font-bold text-rose-400 mt-0.5 tabular-nums">
                    {formatRupiah(kasSummary.totalKeluar)}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-3xl bg-emerald-50/80 border border-emerald-200/80 p-6 sm:p-7 flex flex-col justify-between gap-5 h-full">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-200/70 px-3 py-1 rounded-full">
                  <Coins className="w-3.5 h-3.5" />
                  Dana Sosial & Ronda
                </span>
                <p className="text-slate-600 text-xs sm:text-sm mt-3">
                  Total Hasil Uang Jimpitan Terkumpul
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold text-emerald-950 tracking-tight mt-0.5 tabular-nums">
                  {formatRupiah(jimpitanSummary.totalJimpitan)}
                </p>
              </div>

              <div className="pt-4 border-t border-emerald-200/70 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
                <span>
                  Setoran Terbaru: <strong>{jimpitanSummary.latestPeriode}</strong>
                </span>
                <span className="font-semibold text-emerald-700">
                  100% Untuk Keamanan & Sosial Warga
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Panel Filter & Tab */}
        <Reveal delay={160}>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Tab Switcher (3 Tab) */}
              <div className="inline-flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 self-start gap-1">
                <button
                  onClick={() => setActiveTab("kas")}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                    activeTab === "kas"
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Kas Umum & Penggunaan Dana
                </button>
                <button
                  onClick={() => setActiveTab("jimpitan")}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                    activeTab === "jimpitan"
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Rekap Uang Jimpitan
                </button>
                <button
                  onClick={() => setActiveTab("jadwal")}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                    activeTab === "jadwal"
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Jadwal Ambil Jimpitan
                </button>
              </div>

              {/* Search Input */}
              <div className="relative w-full lg:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    activeTab === "kas"
                      ? "Cari uraian pengeluaran/pemasukan..."
                      : activeTab === "jimpitan"
                      ? "Cari periode, gang, atau regu ronda..."
                      : "Cari tanggal, hari, atau nama petugas..."
                  }
                  className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Filter Bulan & Jenis (Khusus Tab Kas) */}
            {activeTab === "kas" && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/80">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    aria-label="Filter Bulan"
                    className="text-xs sm:text-sm font-medium bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {monthOptions.map((m) => (
                      <option key={m} value={m}>
                        {m === "Semua" ? "Semua Bulan" : `Bulan ${m}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200">
                  {(["Semua", "Pemasukan", "Pengeluaran"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTypeFilter(t)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        typeFilter === t
                          ? "bg-emerald-600 text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Reveal>

        {/* Tabel Data Rincian */}
        <Reveal delay={200}>
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            {activeTab === "kas" ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-4">Tanggal</th>
                        <th className="py-3.5 px-4">Uraian & Penjelasan Penggunaan Dana</th>
                        <th className="py-3.5 px-4">Kategori</th>
                        <th className="py-3.5 px-4">Jenis</th>
                        <th className="py-3.5 px-4 text-right">Nominal (Rp)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                      {filteredKas.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-10 text-center text-slate-400">
                            Tidak ada transaksi yang sesuai dengan filter pencarian.
                          </td>
                        </tr>
                      ) : (
                        filteredKas.map((row) => (
                          <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                              {row.tanggal}
                            </td>
                            <td className="py-3.5 px-4 font-medium text-slate-900 min-w-[220px]">
                              {row.uraian}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                                {row.kategori}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {row.jenis === "Pemasukan" ? (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                  Pemasukan
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">
                                  <ArrowDownRight className="w-3.5 h-3.5" />
                                  Pengeluaran
                                </span>
                              )}
                            </td>
                            <td
                              className={`py-3.5 px-4 text-right font-bold whitespace-nowrap tabular-nums ${
                                row.jenis === "Pemasukan" ? "text-emerald-700" : "text-rose-700"
                              }`}
                            >
                              {row.jenis === "Pemasukan" ? "+" : "-"}
                              {formatRupiah(row.nominal)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Footer Total */}
                <div className="bg-slate-50 border-t border-slate-200 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="text-slate-500">
                      Rekap ({filteredKas.length} baris):
                    </span>
                    <span className="font-semibold text-emerald-700 tabular-nums">
                      Masuk: {formatRupiah(filteredTotals.masuk)}
                    </span>
                    <span className="font-semibold text-rose-700 tabular-nums">
                      Keluar: {formatRupiah(filteredTotals.keluar)}
                    </span>
                  </div>
                  <div className="font-extrabold text-slate-900 tabular-nums">
                    Selisih: {formatRupiah(filteredTotals.net)}
                  </div>
                </div>
              </>
            ) : activeTab === "jimpitan" ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-4">Periode</th>
                        <th className="py-3.5 px-4">Wilayah / Gang</th>
                        <th className="py-3.5 px-4">Regu Petugas</th>
                        <th className="py-3.5 px-4">Tanggal Setor</th>
                        <th className="py-3.5 px-4 text-right">Hasil Terkumpul</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                      {filteredJimpitan.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                            {row.periode}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">{row.wilayah}</td>
                          <td className="py-3.5 px-4 text-slate-600">{row.petugas}</td>
                          <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                            {row.tanggal}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold text-emerald-700 whitespace-nowrap tabular-nums">
                            {formatRupiah(row.nominal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="bg-emerald-50/60 border-t border-emerald-200/70 px-4 py-3.5 flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-emerald-900 font-medium">
                    Total Jimpitan Ditampilkan ({filteredJimpitan.length} setoran)
                  </span>
                  <span className="font-extrabold text-emerald-950 tabular-nums">
                    {formatRupiah(
                      filteredJimpitan.reduce((acc, cur) => acc + cur.nominal, 0)
                    )}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-4">Tanggal</th>
                        <th className="py-3.5 px-4">Hari</th>
                        <th className="py-3.5 px-4">Keterangan</th>
                        <th className="py-3.5 px-4">Nama Petugas Jimpitan</th>
                        <th className="py-3.5 px-4">Wilayah</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                      {filteredJadwal.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-10 text-center text-slate-400">
                            Tidak ada jadwal petugas yang sesuai pencarian.
                          </td>
                        </tr>
                      ) : (
                        filteredJadwal.map((row) => {
                          const isCurrentDuty = activeDuty?.item.id === row.id;
                          return (
                            <tr
                              key={row.id}
                              className={`transition-colors ${
                                isCurrentDuty
                                  ? "bg-emerald-50/70 hover:bg-emerald-50"
                                  : "hover:bg-slate-50/80"
                              }`}
                            >
                              <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <span>{row.tanggal}</span>
                                  {isCurrentDuty && (
                                    <span className="text-[10px] font-extrabold uppercase bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                                      {activeDuty?.isToday ? "Hari Ini" : "Terdekat"}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                                {row.hari}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                                  {row.regu}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 font-bold text-emerald-800 min-w-[240px]">
                                {row.petugas}
                              </td>
                              <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                                {row.wilayah}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="bg-slate-50 border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
                  Jadwal petugas otomatis berganti menyoroti jadwal hari ini atau jadwal berikutnya sesuai tanggal kalender.
                </div>
              </>
            )}
          </div>
        </Reveal>

        <p className="text-xs text-slate-400 mt-4 flex items-center gap-1.5">
          <span>ⓘ</span>
          <span>
            Catatan Privasi: Untuk menjaga keamanan data pribadi warga, rincian iuran per rumah ditampilkan secara kolektif per gang/blok.
          </span>
        </p>
      </div>
    </section>
  );
}