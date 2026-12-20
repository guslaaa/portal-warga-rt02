"use client";

import React, { useState } from "react";
import { FileText, ChevronDown, CheckCircle2, MessageCircle } from "lucide-react";
import { LETTER_SERVICES, PORTAL_CONFIG, COMMITTEE_MEMBERS } from "@/config/portalConfig";
import Reveal from "./Reveal";

export default function ServicesSection() {
  const [openId, setOpenId] = useState<string | null>(LETTER_SERVICES[0].id);

  // Otomatis mengambil nomor WA Sekretaris dari data COMMITTEE_MEMBERS di portalConfig.ts
  const sekretarisWa =
    COMMITTEE_MEMBERS.find((m) => m.id === "sekretaris")?.whatsapp ||
    PORTAL_CONFIG.adminWaNumber;

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="layanan" className="py-16 sm:py-20 scroll-mt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-3">
              <FileText className="w-3.5 h-3.5" />
              Layanan Administrasi Warga
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Syarat & Prosedur Pengurusan Surat
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">
              Alur pengurusan cepat: <strong>1. Siapkan Berkas</strong> →{" "}
              <strong>2. TTD Pengantar RT 02</strong> →{" "}
              <strong>3. Legalisasi RW 05 & Kelurahan Bojongsalaman</strong>.
            </p>
          </div>
        </Reveal>

        <div className="space-y-3">
          {LETTER_SERVICES.map((service, idx) => {
            const isOpen = openId === service.id;
            const waUrl = `https://wa.me/${sekretarisWa}?text=${encodeURIComponent(
              service.waTemplate
            )}`;

            return (
              <Reveal key={service.id} delay={idx * 60}>
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <button
                    onClick={() => toggle(service.id)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        {service.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">{service.subtitle}</p>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180 text-emerald-600" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-2 border-t border-slate-100 bg-slate-50/40 space-y-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                          Berkas yang Perlu Disiapkan:
                        </p>
                        <ul className="space-y-2">
                          {service.requirements.map((req, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <span className="text-xs text-slate-500">
                          Estimasi Proses:{" "}
                          <strong className="text-slate-700">{service.duration}</strong>
                        </span>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Ajukan ke Sekretaris via WA
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}