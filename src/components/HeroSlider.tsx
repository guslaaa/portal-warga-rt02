"use client";

import React, { useEffect, useState } from "react";
import { Calendar, MapPin, ChevronLeft, ChevronRight, ArrowDown } from "lucide-react";

export interface HeroSlide {
  id: string;
  judul: string;
  ringkasan: string;
  tanggal_kegiatan: string;
  lokasi?: string | null;
  foto_url?: string | null;
  slug?: string;
}

const SLIDE_DURATION = 6000;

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

const FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: "default-1",
    judul: "Kerja Bakti Lingkungan & Fogging Nyamuk DBD",
    ringkasan:
      "Pembersihan sedimentasi saluran air menjelang puncak musim hujan dilanjutkan penyemprotan fogging bersama Puskesmas Bojongsalaman.",
    tanggal_kegiatan: "2026-12-20",
    lokasi: "Puspanjolo Selatan & Saluran Utama RT 02",
    foto_url: null,
  },
];

export default function HeroSlider({ slides = [] }: { slides?: HeroSlide[] }) {
  const items = slides.length > 0 ? slides : FALLBACK_SLIDES;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = () => setActive((prev) => (prev + 1) % items.length);
  const prev = () => setActive((prev) => (prev - 1 + items.length) % items.length);

  useEffect(() => {
    if (items.length <= 1 || paused) return;
    const timer = setInterval(next, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [items.length, paused, active]);

  const current = items[active] || items[0];

  return (
    <section
      className="relative w-full h-[460px] sm:h-[520px] overflow-hidden bg-slate-900 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background Slides (Ken Burns Slow Zoom) */}
      {items.map((slide, idx) => {
        const isCurrent = idx === active;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isCurrent ? "opacity-100 z-0" : "opacity-0 -z-10"
            }`}
          >
            {slide.foto_url ? (
              <img
                src={slide.foto_url}
                alt={slide.judul}
                className={`w-full h-full object-cover ${
                  isCurrent ? "animate-kenburns" : ""
                }`}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-emerald-950" />
            )}
          </div>
        );
      })}

      {/* Overlay Gelap */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-900/35 z-10" />

      {/* Konten Teks */}
      <div className="relative z-20 max-w-6xl mx-auto h-full px-4 sm:px-6 flex flex-col justify-center">
        <div key={current.id} className="max-w-2xl space-y-4 animate-hero-text">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-400" />
              {formatTanggalIndo(current.tanggal_kegiatan)}
            </span>
            {current.lokasi && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-400" />
                {current.lokasi}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight tracking-tight">
            {current.judul}
          </h1>

          <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed line-clamp-3 max-w-xl">
            {current.ringkasan}
          </p>

          <div className="pt-2">
            <a
              href="#kegiatan"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 hover:-translate-y-0.5 text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg transition-all"
            >
              Lihat Detail Kegiatan <ArrowDown className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Indikator Progress Bar & Tombol Panah */}
      {items.length > 1 && (
        <div className="absolute bottom-6 inset-x-0 z-20 max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {items.map((slide, idx) => {
              const isCurrent = idx === active;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`relative h-2 rounded-full overflow-hidden transition-all duration-300 ${
                    isCurrent ? "w-10 bg-white/30" : "w-2 bg-white/40 hover:bg-white/70"
                  }`}
                >
                  {isCurrent && (
                    <span
                      key={`${active}-${paused}`}
                      className={`block h-full bg-emerald-400 rounded-full ${
                        paused ? "w-full" : "animate-progress-bar"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Sebelumnya"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Berikutnya"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes kenBurns {
          from {
            transform: scale(1);
          }
          to {
            transform: scale(1.08);
          }
        }
        @keyframes heroTextIn {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes progressBar {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
        .animate-kenburns {
          animation: kenBurns 7s ease-out forwards;
        }
        .animate-hero-text {
          animation: heroTextIn 0.65s ease-out forwards;
        }
        .animate-progress-bar {
          animation: progressBar ${SLIDE_DURATION}ms linear forwards;
        }
      `}</style>
    </section>
  );
}
