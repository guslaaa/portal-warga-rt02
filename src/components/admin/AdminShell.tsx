"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Newspaper,
  FileText,
  UserCheck,
  ExternalLink,
  LogOut,
  ShieldCheck,
  Shield,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";
import { SessionUser } from "@/lib/auth";

const NAV_ITEMS = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/warga", label: "Data Warga", icon: Users },
  { href: "/admin/berita", label: "Berita & Kegiatan", icon: Newspaper },
  { href: "/admin/surat", label: "Surat Keluar", icon: FileText },
  {
    href: "/admin/struktur-pengurus",
    label: "Struktur Pengurus",
    icon: UserCheck,
  },
];

export default function AdminShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Ambil preferensi tema dari localStorage saat halaman dibuka
  useEffect(() => {
    const saved = localStorage.getItem("admin-theme");
    if (saved === "dark") {
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem("admin-theme", next ? "dark" : "light");
      return next;
    });
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const renderNavLinks = () => (
    <nav className="space-y-1.5">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              isActive
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}

      {user.role === "super_admin" && (
        <Link
          href="/admin/pengurus"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
            pathname.startsWith("/admin/pengurus")
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          <Shield className="w-4 h-4 shrink-0" />
          Pengurus & Log
        </Link>
      )}
    </nav>
  );

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row transition-colors print:bg-white print:text-black print:min-h-0">
        {/* Sidebar Desktop (disembunyikan saat cetak) */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-5 justify-between print:hidden">
          <div>
            <div className="flex items-center gap-3 px-2 mb-8">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                  Panel RT 02 / RW 05
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Bojongsalaman
                </p>
              </div>
            </div>

            {renderNavLinks()}
          </div>

          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="px-3 py-2">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {user.nama}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {user.jabatan || user.role}
              </p>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  Mode Terang
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-500" />
                  Mode Gelap
                </>
              )}
            </button>

            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Lihat Portal Publik
            </Link>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </aside>

        {/* Drawer Sidebar Mobile (disembunyikan saat cetak) */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden bg-slate-900/50 backdrop-blur-sm print:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <aside
              className="w-72 max-w-[85vw] h-full bg-white dark:bg-slate-900 p-5 flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between mb-6 px-1">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                        Panel RT 02
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Bojongsalaman
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"
                    aria-label="Tutup menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {renderNavLinks()}
              </div>

              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="px-3 py-2">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {user.nama}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {user.jabatan || user.role}
                  </p>
                </div>

                <Link
                  href="/"
                  target="_blank"
                  className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ExternalLink className="w-4 h-4" />
                  Lihat Portal Publik
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Topbar Mobile (disembunyikan saat cetak) */}
          <header className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-20 print:hidden">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setMobileOpen(true)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                aria-label="Buka menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                Panel RT 02
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-amber-400"
                aria-label="Ganti tema"
              >
                {isDark ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={handleLogout}
                className="text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-3 py-1.5 rounded-lg"
              >
                Keluar
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto print:p-0 print:max-w-none print:mx-0">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
