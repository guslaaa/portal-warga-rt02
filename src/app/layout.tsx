import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Portal Warga RT 02 / RW 05 — Bojongsalaman, Semarang Barat",
  description:
    "Sistem Informasi, Kegiatan Warga, Transparansi Keuangan Kas & Jimpitan, serta Layanan Administrasi RT 02 / RW 05 Kelurahan Bojongsalaman, Kecamatan Semarang Barat, Kota Semarang.",
  icons: {
    icon: "/icon.jpg",
    apple: "/icon.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className={`${plusJakarta.className} antialiased selection:bg-emerald-100 selection:text-emerald-900`}>
        {children}
      </body>
    </html>
  );
}