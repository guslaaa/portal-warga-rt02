import {
  PORTAL_CONFIG,
  FALLBACK_KAS_DATA,
  FALLBACK_JIMPITAN_DATA,
} from "@/config/portalConfig";
import { KasRecord, JimpitanRecord, JimpitanScheduleItem } from "@/types/portal";

const DEFAULT_JADWAL_JIMPITAN: JimpitanScheduleItem[] = [
  {
    id: "jdw-1",
    tanggal: "16 Des 2026",
    hari: "Rabu",
    regu: "Petugas Jimpitan",
    petugas: "Bpk. Agus Setiawan, Bpk. Bambang Sutrisno",
    wilayah: "Gang Puspanjolo Selatan I & II",
  },
  {
    id: "jdw-2",
    tanggal: "19 Des 2026",
    hari: "Sabtu",
    regu: "Petugas Jimpitan",
    petugas: "Sdr. Rizal Kurniawan, Bpk. Dimas Saputra",
    wilayah: "Gang Puspanjolo Selatan I & II",
  },
];

function parseCsvLines(csvText: string): string[][] {
  const cleanText = csvText.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if ((char === "\r" || char === "\n") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") i++;
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell !== "")) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = "";
    } else {
      currentField += char;
    }
  }

  if (currentField || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell !== "")) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function parseNominal(raw: string): number {
  const cleaned = raw.replace(/[^0-9-]/g, "");
  const parsed = Number(cleaned);
  return Number.isNaN(parsed) ? 0 : Math.abs(parsed);
}

export async function fetchFinanceFromSheets(): Promise<{
  kasData: KasRecord[];
  jimpitanData: JimpitanRecord[];
  jadwalJimpitanData: JimpitanScheduleItem[];
  isLiveSheet: boolean;
  lastSynced: string;
}> {
  const urls = PORTAL_CONFIG.sheetsCsvUrls as {
    kasRt: string;
    jimpitan: string;
    jadwalJimpitan?: string;
  };

  let kasData = FALLBACK_KAS_DATA;
  let jimpitanData = FALLBACK_JIMPITAN_DATA;
  let jadwalJimpitanData = DEFAULT_JADWAL_JIMPITAN;
  let isLiveSheet = false;

  try {
    if (urls.kasRt && urls.kasRt.startsWith("http")) {
      const url = `${urls.kasRt}${urls.kasRt.includes("?") ? "&" : "?"}_t=${Date.now()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const rows = parseCsvLines(await res.text());
        const headerIdx = rows.findIndex((r) =>
          r.some((c) => c.toLowerCase().includes("uraian") || c.toLowerCase().includes("tanggal"))
        );
        const dataRows = headerIdx !== -1 ? rows.slice(headerIdx + 1) : rows.slice(1);
        if (dataRows.length > 0) {
          kasData = dataRows
            .filter((cols) => cols.some((c) => c !== ""))
            .map((cols, idx) => {
              const hasExpense = cols.some((cell) => {
                const lower = cell.toLowerCase().trim();
                return lower === "pengeluaran" || lower.includes("pengeluaran") || lower === "keluar";
              });
              return {
                id: `sheet-kas-${idx}`,
                tanggal: cols[0] || "-",
                bulan: cols[1] || "Umum",
                uraian: cols[2] || "Transaksi Kas RT",
                kategori: cols[3] || "Operasional",
                jenis: hasExpense ? "Pengeluaran" : "Pemasukan",
                nominal: parseNominal(cols[5] || cols[cols.length - 1] || "0"),
              };
            });
          isLiveSheet = true;
        }
      }
    }

    if (urls.jimpitan && urls.jimpitan.startsWith("http")) {
      const url = `${urls.jimpitan}${urls.jimpitan.includes("?") ? "&" : "?"}_t=${Date.now()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const rows = parseCsvLines(await res.text());
        const headerIdx = rows.findIndex((r) =>
          r.some((c) => c.toLowerCase().includes("periode") || c.toLowerCase().includes("wilayah"))
        );
        const dataRows = headerIdx !== -1 ? rows.slice(headerIdx + 1) : rows.slice(1);
        if (dataRows.length > 0) {
          jimpitanData = dataRows
            .filter((cols) => cols.some((c) => c !== ""))
            .map((cols, idx) => ({
              id: `sheet-jmp-${idx}`,
              periode: cols[0] || "-",
              wilayah: cols[1] || "Wilayah RT 02",
              petugas: cols[2] || "Regu Ronda",
              tanggal: cols[3] || "-",
              nominal: parseNominal(cols[4] || cols[cols.length - 1] || "0"),
            }));
          isLiveSheet = true;
        }
      }
    }

    if (urls.jadwalJimpitan && urls.jadwalJimpitan.startsWith("http")) {
      const url = `${urls.jadwalJimpitan}${urls.jadwalJimpitan.includes("?") ? "&" : "?"}_t=${Date.now()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const rows = parseCsvLines(await res.text());
        const headerIdx = rows.findIndex((r) =>
          r.some((c) => c.toLowerCase().includes("petugas") || c.toLowerCase().includes("regu"))
        );
        const dataRows = headerIdx !== -1 ? rows.slice(headerIdx + 1) : rows.slice(1);
        if (dataRows.length > 0) {
          jadwalJimpitanData = dataRows
            .filter((cols) => cols.some((c) => c !== ""))
            .map((cols, idx) => ({
              id: `sheet-jdw-${idx}`,
              tanggal: cols[0] || "-",
              hari: cols[1] || "-",
              regu: cols[2] || "Petugas Jimpitan",
              petugas: cols[3] || "-",
              wilayah: cols[4] || "Wilayah RT 02",
            }));
          isLiveSheet = true;
        }
      }
    }
  } catch (error) {
    console.error("Gagal memuat Google Sheets CSV:", error);
  }

  const now = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

  return {
    kasData,
    jimpitanData,
    jadwalJimpitanData,
    isLiveSheet,
    lastSynced: `${now} WIB`,
  };
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}