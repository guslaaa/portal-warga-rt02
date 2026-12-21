"use client";

import React, { useState, useEffect } from "react";
import { Menu, X, Moon, Sun } from "lucide-react";
import { PORTAL_CONFIG } from "@/config/portalConfig";

const NAV_LINKS = [
  { label: "Beranda", href: "#beranda" },
  { label: "Kegiatan", href: "#kegiatan" },
  { label: "Keuangan", href: "#keuangan" },
  { label: "Layanan Surat", href: "#layanan" },
  { label: "Pengurus", href: "#pengurus" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("portal-rt-theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("portal-rt-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("portal-rt-theme", "light");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* Identitas RT */}
        <a
          href="#beranda"
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1"
        >
          <span className="bg-emerald-600 text-white font-bold text-xs sm:text-sm px-2.5 sm:px-3.5 py-2 rounded-xl shadow-sm whitespace-nowrap shrink-0">
            {PORTAL_CONFIG.rtName}
          </span>
          <div className="leading-tight min-w-0 flex-1">
            <p className="font-extrabold text-slate-900 text-sm sm:text-base tracking-tight truncate">
              PORTAL WARGA
            </p>
            <p className="text-[11px] sm:text-xs text-slate-500 truncate">
              {PORTAL_CONFIG.kelurahan} • {PORTAL_CONFIG.kecamatan}
            </p>
          </div>
        </a>

        {/* Navigasi Desktop + Tombol Mode Gelap/Terang */}
        <div className="flex items-center gap-2 sm:gap-5 lg:gap-7 shrink-0">
          <nav className="hidden md:flex items-center gap-6 lg:gap-7">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            onClick={toggleTheme}
            aria-label="Ganti Mode Gelap / Terang"
            title={isDark ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap"}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors shrink-0"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          {/* Tombol Hamburger Mobile */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Buka Menu"
            className="md:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Dropdown Menu Mobile */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4">
          <nav className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
