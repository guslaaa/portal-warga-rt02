"use client";

import React from "react";
import {
  MessageCircle,
  User,
  Phone,
  ShieldAlert,
  Hospital,
  Zap,
  Clock,
  ExternalLink,
} from "lucide-react";

export interface PengurusItem {
  id: string;
  nama: string;
  jabatan: string;
  no_wa?: string | null;
  keterangan?: string | null;
  foto_url?: string | null;
  urutan?: number;
}

function formatWaLink(noWa?: string | null) {
  if (!noWa) return null;
  const digits = noWa.replace(/\D/g, "");
  if (!digits) return null;
  const normalized = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("62")
    ? digits
    : `62${digits}`;
  return `https://wa.me/${normalized}`;
}

const EMERGENCY_CONTACTS = [
  {
    label: "Pos Kamling RT 02",
    number: "0812-3456-7890",
    href: "tel:081234567890",
    icon: ShieldAlert,
  },
  {
    label: "Puskesmas Bojongsalaman",
    number: "(024) 7604522",
    href: "tel:0247604522",
    icon: Hospital,
  },
  {
    label: "Polsek Semarang Barat",
    number: "(024) 7604110",
    href: "tel:0247604110",
    icon: Phone,
  },
  {
    label: "Layanan PLN / PDAM",
    number: "123 / (024) 8315514",
    href: "tel:123",
    icon: Zap,
  },
];

export default function CommitteeAndMap({
  pengurusList = [],
}: {
  pengurusList?: PengurusItem[];
}) {
  // Pengurus berjabatan "Ketua RT" atau urutan pertama masuk ke kartu utama
  const ketua =
    pengurusList.find((p) => p.jabatan.toLowerCase().includes("ketua rt")) ||
    pengurusList[0];

  const anggotaLain = pengurusList.filter((p) => p.id !== ketua?.id);
  const ketuaWaUrl = formatWaLink(ketua?.no_wa);

  return (
    <section
      id="pengurus"
      className="py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-12"
    >
      {/* HEADER */}
      <div>
        <p className="text-[11px] font-bold tracking-widest uppercase text-emerald-600">
          Struktur Organisasi
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
          Jajaran Pengurus RT 02 / RW 05
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Kel. Bojongsalaman, Kec. Semarang Barat — Masa Bakti 2025–2028
        </p>
      </div>

      {/* KARTU UTAMA (KETUA RT / URUTAN #1) */}
      {ketua ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm hover:shadow-md transition-shadow duration-300 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {ketua.jabatan}
            </span>

            <h3 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {ketua.nama}
            </h3>

            {/* Tugas & Tanggung Jawab (diambil dari kolom keterangan di admin) */}
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
              {ketua.keterangan ||
                "Penanggung jawab koordinasi warga, pelayanan administrasi wilayah, dan sinergi bersama RW 05 & Kelurahan Bojongsalaman."}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              {ketuaWaUrl && (
                <a
                  href={ketuaWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 hover:-translate-y-0.5 text-white text-xs sm:text-sm font-bold shadow-sm hover:shadow-md transition-all duration-200"
                >
                  <MessageCircle className="w-4 h-4" />
                  Hubungi via WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="md:col-span-5 flex justify-center md:justify-end">
            <div className="relative py-2">
              {/* Badge atas (animasi mengambang) */}
              <div className="animate-float-badge-1 absolute -top-2 -left-4 z-10 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-md flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <div className="leading-tight">
                  <p className="text-[10px] font-bold text-slate-800">
                    Periode 2025–2028
                  </p>
                  <p className="text-[9px] text-slate-400">Masa Bakti Aktif</p>
                </div>
              </div>

              {/* Foto Lingkaran Ketua RT (bergerak naik-turun pelan) */}
              <div className="animate-float-slow w-52 h-52 sm:w-60 sm:h-60 rounded-full overflow-hidden bg-slate-100 border-4 border-white shadow-lg flex items-center justify-center ring-4 ring-emerald-50">
                {ketua.foto_url ? (
                  <img
                    src={ketua.foto_url}
                    alt={ketua.nama}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-20 h-20 text-slate-300" />
                )}
              </div>

              {/* Badge bawah kiri (animasi mengambang) */}
              <div className="animate-float-badge-2 absolute bottom-3 -left-6 z-10 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-md flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <div className="leading-tight">
                  <p className="text-[10px] font-bold text-slate-800">
                    Fast Response WA
                  </p>
                  <p className="text-[9px] text-slate-400">
                    Surat Pengantar &amp; Warga
                  </p>
                </div>
              </div>

              {/* Badge bawah kanan (animasi mengambang) */}
              <div className="animate-float-badge-3 absolute -bottom-1 right-2 z-10 bg-slate-900 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-md">
                RT 02 / RW 05
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-sm text-slate-400">
          Data pengurus belum tersedia. Silakan tambahkan melalui panel admin.
        </div>
      )}

      {/* GRID 3 KOLOM PENGURUS LAINNYA */}
      {anggotaLain.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {anggotaLain.map((item) => {
            const waUrl = formatWaLink(item.no_wa);
            return (
              <div
                key={item.id}
                className="group bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl p-4 shadow-sm hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 flex items-start gap-4"
              >
                <div className="w-16 h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 group-hover:border-emerald-200 shrink-0 flex items-center justify-center transition-colors duration-300">
                  {item.foto_url ? (
                    <img
                      src={item.foto_url}
                      alt={item.nama}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <User className="w-8 h-8 text-slate-300 group-hover:text-emerald-400 transition-colors duration-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[11px] font-bold text-emerald-600 truncate">
                    {item.jabatan}
                  </p>
                  <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-emerald-700 truncate transition-colors duration-200">
                    {item.nama}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {item.keterangan ||
                      `Membantu pelaksanaan tugas ${item.jabatan} di lingkungan RT 02 / RW 05.`}
                  </p>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline pt-1 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Hubungi via WhatsApp
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PETA WILAYAH & NOMOR DARURAT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
        {/* Peta Google Maps */}
        <div className="lg:col-span-7 relative bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm min-h-[320px]">
          <iframe
            title="Peta RT 02 RW 05 Bojongsalaman"
            src="https://www.google.com/maps?q=Jl.+Puspanjolo+Selatan+No.+201+Bojongsalaman+Semarang+Barat&output=embed"
            className="w-full h-full min-h-[320px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-sm text-white rounded-2xl p-3.5 max-w-[260px] shadow-lg">
            <p className="text-xs font-extrabold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Puspanjolo Selatan No. 201
            </p>
            <p className="text-[10px] text-slate-300 mt-0.5 leading-snug">
              Bojongsalaman, Semarang Barat, Kota Semarang 50141
            </p>
            <a
              href="https://maps.google.com/?q=Jl.+Puspanjolo+Selatan+No.+201+Bojongsalaman+Semarang+Barat"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-[10px] font-bold text-white transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Open in Maps
            </a>
          </div>
        </div>

        {/* Nomor Darurat & Layanan Publik */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-5">
          <div>
            <p className="text-[10px] font-bold tracking-widest uppercase text-rose-500">
              Nomor Darurat &amp; Layanan Publik
            </p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
              Akses Cepat Semarang Barat
            </h3>

            <div className="mt-4 space-y-2.5">
              {EMERGENCY_CONTACTS.map((c) => {
                const Icon = c.icon;
                return (
                  <a
                    key={c.label}
                    href={c.href}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-100 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 text-xs font-bold text-slate-700">
                      <Icon className="w-4 h-4 text-emerald-600 shrink-0" />
                      {c.label}
                    </span>
                    <span className="text-xs font-extrabold text-emerald-700 tabular-nums whitespace-nowrap">
                      {c.number}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          <a
            href={ketuaWaUrl || "#pengurus"}
            target={ketuaWaUrl ? "_blank" : undefined}
            rel={ketuaWaUrl ? "noopener noreferrer" : undefined}
            className="block rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 text-center transition-colors shadow-sm"
          >
            <p className="text-xs font-extrabold">
              Belum tergabung di grup informasi warga RT 02 / RW 05?
            </p>
            <p className="text-[11px] text-emerald-100 mt-0.5">
              Hubungi Ketua RT untuk masuk ke grup WhatsApp resmi
            </p>
          </a>
        </div>
      </div>

      {/* Animasi Halus Khusus Foto & Badge Ketua RT */}
      <style jsx>{`
        @keyframes floatSlow {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        @keyframes floatBadgeA {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        @keyframes floatBadgeB {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(6px);
          }
        }
        .animate-float-slow {
          animation: floatSlow 4.5s ease-in-out infinite;
        }
        .animate-float-badge-1 {
          animation: floatBadgeA 3.8s ease-in-out infinite;
        }
        .animate-float-badge-2 {
          animation: floatBadgeB 4.2s ease-in-out infinite 0.5s;
        }
        .animate-float-badge-3 {
          animation: floatBadgeA 3.5s ease-in-out infinite 1s;
        }
      `}</style>
    </section>
  );
}
