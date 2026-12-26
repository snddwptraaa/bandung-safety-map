import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  BandungAnalyticsSchema,
  ClustersGeoJSONSchema,
  IncidentsGeoJSONSchema,
  type BandungAnalytics,
  type ClustersGeoJSON,
  type IncidentsGeoJSON,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "public", "data");

export async function loadBandungData(): Promise<{
  incidents: IncidentsGeoJSON;
  clusters: ClustersGeoJSON;
  analytics: BandungAnalytics;
}> {
  "use cache";
  const [incidentsRaw, clustersRaw, analyticsRaw] = await Promise.all([
    readFile(path.join(DATA_DIR, "bandung-incidents.geojson"), "utf-8"),
    readFile(path.join(DATA_DIR, "bandung-clusters.geojson"), "utf-8"),
    readFile(path.join(DATA_DIR, "bandung-analytics.json"), "utf-8"),
  ]);

  return {
    incidents: IncidentsGeoJSONSchema.parse(JSON.parse(incidentsRaw)),
    clusters: ClustersGeoJSONSchema.parse(JSON.parse(clustersRaw)),
    analytics: BandungAnalyticsSchema.parse(JSON.parse(analyticsRaw)),
  };
}
