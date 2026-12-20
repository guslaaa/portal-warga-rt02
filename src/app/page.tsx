import Navbar from "@/components/Navbar";
import HeroSlider, { HeroSlide } from "@/components/HeroSlider";
import ActivitiesSection from "@/components/ActivitiesSection";
import FinanceDashboard from "@/components/FinanceDashboard";
import ServicesSection from "@/components/ServicesSection";
import CommitteeAndMap, { PengurusItem } from "@/components/CommitteeAndMap";
import Footer from "@/components/Footer";
import { fetchFinanceFromSheets } from "@/lib/sheetsFetcher";
import { getPublishedBerita } from "@/lib/publicBerita";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // 1. Data keuangan & jimpitan dari Google Sheets
  const { kasData, jimpitanData, jadwalJimpitanData, isLiveSheet, lastSynced } =
    await fetchFinanceFromSheets();

  // 2. Data berita terbaru untuk section Kegiatan
  const beritaTerbaru = await getPublishedBerita(6);

  // 3. Data berita yang dicentang tampil_hero untuk Hero Slider (maks. 5 slide)
  const heroRaw = await query<HeroSlide>(
    `SELECT id, judul, slug, ringkasan, tanggal_kegiatan, lokasi, foto_url
     FROM berita
     WHERE status = 'tayang' AND tampil_hero = true
     ORDER BY tanggal_kegiatan DESC, created_at DESC
     LIMIT 5`
  );

  const heroSlides: HeroSlide[] = heroRaw.map((row) => {
    const rawDate = row.tanggal_kegiatan as unknown;
    const isoDate =
      rawDate instanceof Date
        ? `${rawDate.getFullYear()}-${String(rawDate.getMonth() + 1).padStart(
            2,
            "0"
          )}-${String(rawDate.getDate()).padStart(2, "0")}`
        : String(rawDate).slice(0, 10);
    return { ...row, tanggal_kegiatan: isoDate };
  });

  // 4. Data struktur pengurus aktif dari PostgreSQL
  const pengurusList = await query<PengurusItem>(
    `SELECT id, nama, jabatan, no_wa, keterangan, foto_url, urutan
     FROM struktur_pengurus
     WHERE aktif = true
     ORDER BY urutan ASC, created_at ASC`
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSlider slides={heroSlides} />
        <ActivitiesSection items={beritaTerbaru} />
        <FinanceDashboard
          initialKas={kasData}
          initialJimpitan={jimpitanData}
          initialJadwalJimpitan={jadwalJimpitanData}
          initialIsLive={isLiveSheet}
          initialSyncedAt={lastSynced}
        />
        <ServicesSection />
        <CommitteeAndMap pengurusList={pengurusList} />
      </main>
      <Footer />
    </div>
  );
}
