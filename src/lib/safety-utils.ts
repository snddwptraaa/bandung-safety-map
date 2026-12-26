import distance from "@turf/distance";
import { point } from "@turf/helpers";

export { cn } from "./utils";

import type {
  AlertTier,
  DistrictInfo,
  IncidentFeature,
  TimeFilter,
} from "./types";

export const TIER_STYLE: Record<
  AlertTier,
  {
    color: string;
    mapHex: string;
    bgSoft: string;
    borderSoft: string;
    textDark: string;
    label: string;
    symbol: string;
  }
> = {
  tinggi: {
    color: "var(--status-high)",
    mapHex: "#C83226",
    bgSoft: "var(--surface-high-soft)",
    borderSoft: "rgba(200, 50, 38, 0.35)",
    textDark: "var(--text-high-strong)",
    label: "Waspada Tinggi",
    symbol: "▲",
  },
  sedang: {
    color: "var(--status-medium)",
    mapHex: "#B45309",
    bgSoft: "var(--surface-medium-soft)",
    borderSoft: "rgba(180, 83, 9, 0.38)",
    textDark: "var(--text-medium-strong)",
    label: "Hati-Hati",
    symbol: "●",
  },
  rendah: {
    color: "var(--status-low)",
    mapHex: "#15803D",
    bgSoft: "var(--surface-low-soft)",
    borderSoft: "rgba(21, 128, 61, 0.32)",
    textDark: "var(--text-low-strong)",
    label: "Pantau Normal",
    symbol: "■",
  },
};

export function filterIncidents(
  features: IncidentFeature[],
  timeFilter: TimeFilter,
  query: string
): IncidentFeature[] {
  const q = query.trim().toLowerCase();
  return features.filter((feat) => {
    const p = feat.properties;
    if (timeFilter !== "semua" && p.timeGroup !== timeFilter) {
      return false;
    }
    if (!q) return true;
    return (
      p.kecamatan.toLowerCase().includes(q) ||
      p.detailTkp.toLowerCase().includes(q) ||
      p.judul.toLowerCase().includes(q) ||
      p.kategori.toLowerCase().includes(q)
    );
  });
}

export function findNearestDistrict(
  lat: number,
  lon: number,
  districts: DistrictInfo[]
): { district: DistrictInfo; distanceKm: number } | null {
  if (districts.length === 0) return null;

  const userPt = point([lon, lat]);
  let best: { district: DistrictInfo; distanceKm: number } | null = null;

  for (const d of districts) {
    const dist = distance(userPt, point(d.centroid), { units: "kilometers" });
    if (!best || dist < best.distanceKm) {
      best = { district: d, distanceKm: Math.round(dist * 10) / 10 };
    }
  }
  return best;
}

export function exportDistrictsToCsv(districts: DistrictInfo[]): string {
  const headers = [
    "Kecamatan",
    "Status Kewaspadaan",
    "Jumlah Kejadian 2026",
    "Jam Paling Rawan",
    "Risiko Utama",
    "Dini Hari",
    "Pagi",
    "Siang",
    "Sore",
    "Malam",
  ];
  const escape = (val: string | number) =>
    `"${String(val).replaceAll('"', '""')}"`;

  const rows = districts.map((d) =>
    [
      d.kecamatan,
      d.labelTingkat,
      d.totalInsiden,
      d.jamRawanSingkat,
      d.kategoriDominan,
      d.jadwalWaktu.diniHari.tingkat,
      d.jadwalWaktu.pagi.tingkat,
      d.jadwalWaktu.siang.tingkat,
      d.jadwalWaktu.sore.tingkat,
      d.jadwalWaktu.malam.tingkat,
    ]
      .map(escape)
      .join(",")
  );
  return [headers.map(escape).join(","), ...rows].join("\n");
}
