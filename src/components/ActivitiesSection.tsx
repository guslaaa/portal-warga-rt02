"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Share2,
  X,
  ChevronLeft,
  ChevronRight,
  Images,
  Newspaper,
} from "lucide-react";

export interface ActivityItem {
  id: string;
  judul: string;
  slug?: string;
  ringkasan: string;
  isi_lengkap?: string | null;
  tanggal_kegiatan: string;
  lokasi?: string | null;
  foto_url?: string | null;
  galeri_urls?: string[] | null;
  status?: string;
  kategori?: string | null;
}

function formatTanggalIndo(dateStr: string) {
  const clean = String(dateStr).slice(0, 10);
  const date = new Date(`${clean}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getAllPhotos(item: ActivityItem): string[] {
  const list = [
    item.foto_url,
    ...(Array.isArray(item.galeri_urls) ? item.galeri_urls : []),
  ].filter((u): u is string => Boolean(u && String(u).trim()));
  return Array.from(new Set(list));
}

export default function ActivitiesSection({
  items = [],
}: {
  items?: ActivityItem[];
}) {
  const [selected, setSelected] = useState<ActivityItem | null>(null);
  const [activeImg, setActiveImg] = useState(0);

  const openModal = (item: ActivityItem) => {
    setSelected(item);
    setActiveImg(0);
  };

  const closeModal = () => {
    setSelected(null);
    setActiveImg(0);
  };

  // Tutup modal dengan tombol Esc
  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  const activePhotos = selected ? getAllPhotos(selected) : [];
  const hasMultiplePhotos = activePhotos.length > 1;

  const prevPhoto = () => {
    setActiveImg((prev) => (prev - 1 + activePhotos.length) % activePhotos.length);
  };

  const nextPhoto = () => {
    setActiveImg((prev) => (prev + 1) % activePhotos.length);
  };

  const buildWaShareLink = (item: ActivityItem) => {
    const text = [
      `*${item.judul}*`,
      `Tanggal: ${formatTanggalIndo(item.tanggal_kegiatan)}`,
      `Lokasi: ${item.lokasi || "Lingkungan RT 02 / RW 05"}`,
      "",
      item.ringkasan,
      "",
      "Info resmi Portal Warga RT 02 / RW 05 Bojongsalaman",
    ].join("\n");
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  return (
    <section
      id="kegiatan"
      className="py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-8"
    >
      {/* Header Section */}
      <div>
        <p className="text-[11px] font-bold tracking-widest uppercase text-emerald-600">
          Kabar &amp; Agenda Wilayah
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
          Berita &amp; Kegiatan Warga
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Dokumentasi kegiatan terbaru dan pengumuman resmi RT 02 / RW 05 Bojongsalaman.
        </p>
      </div>

      {/* Grid Kartu Kegiatan */}
      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-sm text-slate-400">
          Belum ada kegiatan atau berita yang ditayangkan.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => {
            const photos = getAllPhotos(item);
            return (
              <article
                key={item.id}
                onClick={() => openModal(item)}
                className="group cursor-pointer bg-white border border-slate-200 hover:border-emerald-300 rounded-3xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative h-48 bg-slate-100 overflow-hidden flex items-center justify-center">
                  {photos[0] ? (
                    <img
                      src={photos[0]}
                      alt={item.judul}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <Newspaper className="w-10 h-10 text-slate-300" />
                  )}

                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold shadow-sm">
                    Kegiatan RT
                  </span>

                  {photos.length > 1 && (
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-[10px] font-bold backdrop-blur-sm">
                      <Images className="w-3 h-3" />
                      {photos.length} Foto
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    {formatTanggalIndo(item.tanggal_kegiatan)}
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900 group-hover:text-emerald-700 leading-snug line-clamp-2 transition-colors">
                    {item.judul}
                  </h3>

                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {item.ringkasan}
                  </p>

                  <span className="mt-auto pt-3 text-xs font-bold text-emerald-600 group-hover:underline">
                    Lihat detail &amp; dokumentasi →
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Detail & Galeri Foto */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Area Foto Utama + Navigasi Slider */}
            <div className="relative h-64 sm:h-80 bg-slate-900 overflow-hidden flex items-center justify-center">
              {activePhotos.length > 0 ? (
                <img
                  src={activePhotos[activeImg]}
                  alt={`${selected.judul} - Foto ${activeImg + 1}`}
                  className="w-full h-full object-cover transition-all duration-300"
                />
              ) : (
                <Newspaper className="w-12 h-12 text-slate-500" />
              )}

              {/* Overlay gradasi bawah */}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/75 to-transparent pointer-events-none" />

              {/* Tombol Tutup */}
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Panah Kiri / Kanan */}
              {hasMultiplePhotos && (
                <>
                  <button
                    type="button"
                    onClick={prevPhoto}
                    aria-label="Foto sebelumnya"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextPhoto}
                    aria-label="Foto berikutnya"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Badge di kiri bawah */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-sm">
                  Kegiatan RT
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-900/75 text-white text-xs font-semibold backdrop-blur-sm">
                  Terlaksana
                </span>
              </div>

              {/* Indikator Jumlah Foto di kanan bawah */}
              {hasMultiplePhotos && (
                <span className="absolute bottom-4 right-4 px-2.5 py-1 rounded-full bg-slate-950/75 text-white text-[11px] font-bold backdrop-blur-sm">
                  {activeImg + 1} / {activePhotos.length}
                </span>
              )}
            </div>

            {/* Thumbnail Galeri */}
            {hasMultiplePhotos && (
              <div className="px-6 pt-4 flex items-center gap-2 overflow-x-auto pb-1">
                {activePhotos.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setActiveImg(idx)}
                    className={`relative w-16 h-12 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      idx === activeImg
                        ? "border-emerald-600 ring-2 ring-emerald-200"
                        : "border-transparent opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Konten Detail */}
            <div className="p-6 space-y-5">
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                {selected.judul}
              </h3>

              {/* Kotak Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong className="font-bold text-slate-900">Tanggal:</strong>{" "}
                    {formatTanggalIndo(selected.tanggal_kegiatan)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong className="font-bold text-slate-900">Waktu:</strong>{" "}
                    Menyesuaikan agenda
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong className="font-bold text-slate-900">Lokasi:</strong>{" "}
                    {selected.lokasi || "Lingkungan RT 02 / RW 05"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong className="font-bold text-slate-900">Pelaksana:</strong>{" "}
                    Pengurus RT 02
                  </span>
                </div>
              </div>

              {/* Isi Berita */}
              <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {selected.isi_lengkap || selected.ringkasan}
              </div>

              {/* Tombol Aksi */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={buildWaShareLink(selected)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  Bagikan ke Grup WA
                </a>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
