import React from "react";
import { PORTAL_CONFIG } from "@/config/portalConfig";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 py-10 border-t border-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
        <div className="text-center sm:text-left">
          <p className="font-bold text-white">
            Portal Warga {PORTAL_CONFIG.rtName} — {PORTAL_CONFIG.kelurahan}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {PORTAL_CONFIG.kecamatan}, {PORTAL_CONFIG.kota}, Jawa Tengah
          </p>
        </div>

        <p className="text-xs text-slate-500 text-center sm:text-right">
          Transparansi Lingkungan, Keuangan & Pelayanan Warga • © {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}