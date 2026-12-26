import { z } from "zod";

export const AlertTierSchema = z.enum(["tinggi", "sedang", "rendah"]);
export type AlertTier = z.infer<typeof AlertTierSchema>;

export const TimeGroupSchema = z.enum([
  "malam_dinihari",
  "pagi_siang",
  "sore",
  "tidak_disebutkan",
]);
export type TimeGroup = z.infer<typeof TimeGroupSchema>;

export type TimeFilter = "semua" | "malam_dinihari" | "pagi_siang" | "sore";

export const IncidentPropertiesSchema = z.object({
  eventId: z.string(),
  judul: z.string(),
  kategori: z.string(),
  bobot: z.number(),
  kecamatan: z.string(),
  detailTkp: z.string(),
  jamKejadian: z.string(),
  faseWaktu: z.string(),
  faseSingkat: z.string(),
  timeGroup: TimeGroupSchema,
  waktuBerita: z.string(),
  sumber: z.string(),
  url: z.string(),
  clusterId: z.number(),
  tingkat: AlertTierSchema,
});

export const IncidentFeatureSchema = z.object({
  type: z.literal("Feature"),
  geometry: z.object({
    type: z.literal("Point"),
    coordinates: z.tuple([z.number(), z.number()]),
  }),
  properties: IncidentPropertiesSchema,
});

export const IncidentsGeoJSONSchema = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(IncidentFeatureSchema),
});

export const ClusterPropertiesSchema = z.object({
  clusterId: z.number(),
  namaArea: z.string(),
  kecamatanDominan: z.string(),
  jumlahInsiden: z.number(),
  skorKeparahan: z.number(),
  kategoriDominan: z.string(),
  faseDominan: z.string(),
  faseSingkat: z.string(),
  tingkat: AlertTierSchema,
  centroid: z.tuple([z.number(), z.number()]),
  saranWarga: z.array(z.string()),
});

export const ClusterFeatureSchema = z.object({
  type: z.literal("Feature"),
  geometry: z.object({
    type: z.literal("Polygon"),
    coordinates: z.array(z.array(z.tuple([z.number(), z.number()]))),
  }),
  properties: ClusterPropertiesSchema,
});

export const ClustersGeoJSONSchema = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(ClusterFeatureSchema),
});

export const ScheduleCellSchema = z.object({
  skor: z.number(),
  tingkat: z.enum(["Tinggi", "Sedang", "Rendah"]),
});

export const DistrictInfoSchema = z.object({
  kecamatan: z.string(),
  totalInsiden: z.number(),
  skorKeparahan: z.number(),
  insidenMalamDiniHari: z.number(),
  indeksPrioritas: z.number(),
  tingkat: AlertTierSchema,
  labelTingkat: z.string(),
  simbol: z.string(),
  kategoriDominan: z.string(),
  shiftKritis: z.string(),
  jamRawanSingkat: z.string(),
  centroid: z.tuple([z.number(), z.number()]),
  ringkasanWarga: z.string(),
  saranWarga: z.array(z.string()),
  jadwalWaktu: z.object({
    diniHari: ScheduleCellSchema,
    pagi: ScheduleCellSchema,
    siang: ScheduleCellSchema,
    sore: ScheduleCellSchema,
    malam: ScheduleCellSchema,
  }),
});

export const BandungAnalyticsSchema = z.object({
  generatedAt: z.string(),
  datasetYear: z.number(),
  totalIncidents: z.number(),
  knownTimeCount: z.number(),
  unknownTimeCount: z.number(),
  nightDawnCount: z.number(),
  nightDawnPct: z.number(),
  activeClusterCount: z.number(),
  highAlertDistrictCount: z.number(),
  timeDistribution: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      count: z.number(),
      isPeak: z.boolean(),
    })
  ),
  categoryDistribution: z.array(
    z.object({
      label: z.string(),
      count: z.number(),
    })
  ),
  districts: z.array(DistrictInfoSchema),
});

export type IncidentFeature = z.infer<typeof IncidentFeatureSchema>;
export type IncidentsGeoJSON = z.infer<typeof IncidentsGeoJSONSchema>;
export type ClusterFeature = z.infer<typeof ClusterFeatureSchema>;
export type ClustersGeoJSON = z.infer<typeof ClustersGeoJSONSchema>;
export type DistrictInfo = z.infer<typeof DistrictInfoSchema>;
export type BandungAnalytics = z.infer<typeof BandungAnalyticsSchema>;
