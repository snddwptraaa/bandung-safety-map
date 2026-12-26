"use client";

import "mapbox-gl/dist/mapbox-gl.css";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Map, {
  Layer,
  Marker,
  NavigationControl,
  Popup,
  Source,
  type LayerProps,
  type MapMouseEvent,
  type MapRef,
} from "react-map-gl/mapbox";
import { MapPin } from "lucide-react";

import { useTheme, type Theme } from "@/components/theme-provider";
import { Badge } from "@/components/ui/badge";
import { TIER_STYLE } from "@/lib/safety-utils";
import type {
  AlertTier,
  ClusterFeature,
  ClustersGeoJSON,
  DistrictInfo,
  IncidentFeature,
} from "@/lib/types";

function tierBadgeVariant(tier: AlertTier): "high" | "medium" | "low" {
  if (tier === "tinggi") return "high";
  if (tier === "sedang") return "medium";
  return "low";
}

interface BandungMapProps {
  incidents: IncidentFeature[];
  clusters: ClustersGeoJSON;
  districts: DistrictInfo[];
  selectedDistrict: DistrictInfo | null;
  onSelectDistrict: (districtName: string) => void;
  userLocation: { lat: number; lon: number } | null;
  focusCoords: { lat: number; lon: number; zoom?: number } | null;
}

const BANDUNG_VIEW = {
  longitude: 107.632,
  latitude: -6.922,
  zoom: 11.6,
};

const LIGHT_MAP_STYLE = "mapbox://styles/mapbox/light-v11";
const DARK_MAP_STYLE = "mapbox://styles/mapbox/dark-v11";
const emptySubscribe = () => () => {};

const CLUSTER_FILL_LAYER: LayerProps = {
  id: "clusters-fill",
  type: "fill",
  paint: {
    "fill-color": [
      "match",
      ["get", "tingkat"],
      "tinggi",
      "#C83226",
      "sedang",
      "#B45309",
      "#15803D",
    ],
    "fill-opacity": 0.14,
  },
};

const CLUSTER_LINE_LAYER: LayerProps = {
  id: "clusters-line",
  type: "line",
  paint: {
    "line-color": [
      "match",
      ["get", "tingkat"],
      "tinggi",
      "#C83226",
      "sedang",
      "#B45309",
      "#15803D",
    ],
    "line-width": 1.6,
    "line-opacity": 0.72,
  },
};

function hasValidMapboxToken(token: string | undefined): token is string {
  return Boolean(
    token &&
      token.startsWith("pk.") &&
      !token.includes("your_mapbox_public_token")
  );
}

// Proyeksi koordinat Bandung ke viewport SVG untuk mode pratinjau lokal (tanpa token)
const SVG_BOUNDS = {
  minLon: 107.552,
  maxLon: 107.738,
  minLat: -6.968,
  maxLat: -6.868,
  w: 900,
  h: 620,
};

function projectToSvg(lon: number, lat: number): [number, number] {
  const x =
    40 +
    ((lon - SVG_BOUNDS.minLon) / (SVG_BOUNDS.maxLon - SVG_BOUNDS.minLon)) *
      (SVG_BOUNDS.w - 80);
  const y =
    40 +
    ((SVG_BOUNDS.maxLat - lat) / (SVG_BOUNDS.maxLat - SVG_BOUNDS.minLat)) *
      (SVG_BOUNDS.h - 80);
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

function FallbackDaylightMap({
  incidents,
  clusters,
  selectedDistrict,
  onSelectDistrict,
  userLocation,
}: Omit<BandungMapProps, "districts" | "focusCoords">) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [activeIncident, setActiveIncident] = useState<IncidentFeature | null>(
    null
  );

  const arterialRoads: Array<{
    name: string;
    points: Array<[number, number]>;
    lx: number;
    ly: number;
  }> = [
    {
      name: "Jl. Pasteur – Surapati",
      points: [
        [107.565, -6.893],
        [107.61, -6.899],
        [107.65, -6.9],
        [107.705, -6.909],
      ],
      lx: 112,
      ly: 186,
    },
    {
      name: "Jl. Sudirman – Asia Afrika",
      points: [
        [107.562, -6.921],
        [107.606, -6.921],
        [107.64, -6.924],
        [107.72, -6.925],
      ],
      lx: 98,
      ly: 344,
    },
    {
      name: "Jl. Soekarno-Hatta",
      points: [
        [107.56, -6.943],
        [107.61, -6.946],
        [107.665, -6.947],
        [107.728, -6.932],
      ],
      lx: 586,
      ly: 486,
    },
    {
      name: "Jl. Ir. H. Juanda (Dago)",
      points: [
        [107.615, -6.872],
        [107.613, -6.901],
        [107.61, -6.921],
        [107.608, -6.955],
      ],
      lx: 342,
      ly: 72,
    },
  ];

  const getPolygonPoints = (cluster: ClusterFeature): string => {
    const ring = cluster.geometry.coordinates[0] ?? [];
    return ring.map(([lon, lat]) => projectToSvg(lon, lat).join(",")).join(" ");
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-map">
      <svg
        viewBox={`0 0 ${SVG_BOUNDS.w} ${SVG_BOUNDS.h}`}
        className="h-full w-full"
        role="img"
        aria-label="Peta kewaspadaan wilayah Kota Bandung"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect
          width={SVG_BOUNDS.w}
          height={SVG_BOUNDS.h}
          fill={isDark ? "#111115" : "#ECEAE2"}
        />

        {/* Blok kota halus */}
        <g fill={isDark ? "#19191F" : "#E2DFD5"} opacity={isDark ? "0.9" : "0.65"}>
          <rect x="90" y="95" width="170" height="100" rx="10" />
          <rect x="330" y="80" width="190" height="120" rx="10" />
          <rect x="130" y="255" width="190" height="125" rx="10" />
          <rect x="390" y="245" width="180" height="120" rx="10" />
          <rect x="615" y="265" width="210" height="125" rx="10" />
          <rect x="110" y="425" width="220" height="115" rx="10" />
          <rect x="395" y="420" width="235" height="120" rx="10" />
        </g>

        {/* Koridor arteri Kota Bandung */}
        {arterialRoads.map((road) => {
          const d = road.points
            .map(([lon, lat], idx) => {
              const [x, y] = projectToSvg(lon, lat);
              return `${idx === 0 ? "M" : "L"}${x},${y}`;
            })
            .join(" ");
          return (
            <g key={road.name}>
              <path
                d={d}
                fill="none"
                stroke={isDark ? "#1E1E26" : "#CFCAC0"}
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={d}
                fill="none"
                stroke={isDark ? "#2B2B33" : "#FFFFFF"}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text
                x={road.lx}
                y={road.ly}
                fontSize="12"
                fontWeight="500"
                fill={isDark ? "#8E8E98" : "#6B6760"}
              >
                {road.name}
              </text>
            </g>
          );
        })}

        {/* 9 Poligon kluster riil */}
        {clusters.features.map((cluster) => {
          const style = TIER_STYLE[cluster.properties.tingkat];
          const [cx, cy] = projectToSvg(
            cluster.properties.centroid[0],
            cluster.properties.centroid[1]
          );
          const isSelected =
            selectedDistrict?.kecamatan === cluster.properties.kecamatanDominan;

          return (
            <g
              key={cluster.properties.clusterId}
              className="cursor-pointer"
              onClick={() => onSelectDistrict(cluster.properties.kecamatanDominan)}
            >
              <polygon
                points={getPolygonPoints(cluster)}
                fill={style.mapHex}
                fillOpacity={isSelected ? 0.24 : isDark ? 0.18 : 0.13}
                stroke={style.mapHex}
                strokeWidth={isSelected ? 2.2 : 1.4}
                strokeOpacity={isSelected ? 0.95 : 0.72}
              />
              <g transform={`translate(${cx}, ${cy})`}>
                <rect
                  x="-64"
                  y="-12"
                  width="128"
                  height="22"
                  rx="6"
                  fill={isDark ? "#141417" : "#FFFFFF"}
                  fillOpacity="0.92"
                  stroke={style.mapHex}
                  strokeOpacity="0.55"
                  strokeWidth="1"
                />
                <text
                  textAnchor="middle"
                  y="3"
                  fontSize="11.5"
                  fontWeight="600"
                  fill={style.textDark}
                >
                  {style.symbol}{" "}
                  {cluster.properties.kecamatanDominan.length > 14
                    ? cluster.properties.kecamatanDominan.slice(0, 13) + "…"
                    : cluster.properties.kecamatanDominan}{" "}
                  ({cluster.properties.jumlahInsiden})
                </text>
              </g>
            </g>
          );
        })}

        {/* Titik insiden terfilter */}
        {incidents.map((feat) => {
          const [lon, lat] = feat.geometry.coordinates;
          const [x, y] = projectToSvg(lon, lat);
          const style = TIER_STYLE[feat.properties.tingkat];
          return (
            <circle
              key={feat.properties.eventId}
              cx={x}
              cy={y}
              r={feat.properties.bobot >= 4 ? 5.5 : 4.2}
              fill={style.mapHex}
              stroke={isDark ? "#141417" : "#FFFFFF"}
              strokeWidth="1.4"
              className="cursor-pointer transition-transform hover:scale-125"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIncident(feat);
                if (feat.properties.kecamatan !== "Kota Bandung (Umum)") {
                  onSelectDistrict(feat.properties.kecamatan);
                }
              }}
            >
              <title>
                {feat.properties.kecamatan} — {feat.properties.kategori}
              </title>
            </circle>
          );
        })}

        {/* Penanda lokasi GPS pengguna */}
        {userLocation && (() => {
          const [ux, uy] = projectToSvg(userLocation.lon, userLocation.lat);
          return (
            <g transform={`translate(${ux}, ${uy})`}>
              <circle r="14" fill="#1D4ED8" fillOpacity="0.2" />
              <circle r="7" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2.5" />
            </g>
          );
        })()}
      </svg>

      {/* Notice mode pratinjau lokal */}
      <div className="absolute top-3 left-3 max-w-[360px] rounded-lg border border-ink/15 bg-surface/95 px-3.5 py-2.5 text-[13px] text-ink-secondary shadow-sm backdrop-blur-sm">
        <span className="font-semibold text-ink">Pratinjau peta lokal.</span>{" "}
        Isi <code className="rounded bg-subtle px-1 font-mono text-[12px]">NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> di{" "}
        <code className="rounded bg-subtle px-1 font-mono text-[12px]">web/.env.local</code> untuk peta jalan Mapbox penuh.
      </div>

      {/* Popup insiden terpilih pada mode fallback */}
      {activeIncident && (
        <div className="absolute right-3 bottom-16 z-10 w-[300px] rounded-xl border border-ink/15 bg-surface p-4 shadow-md">
          <div className="flex items-start justify-between gap-2">
            <Badge
              variant={tierBadgeVariant(activeIncident.properties.tingkat)}
              className="px-2 py-0.5 text-[12px]"
            >
              {TIER_STYLE[activeIncident.properties.tingkat].symbol}{" "}
              {activeIncident.properties.kategori}
            </Badge>
            <button
              type="button"
              onClick={() => setActiveIncident(null)}
              aria-label="Tutup rincian kejadian"
              className="text-[14px] font-semibold text-ink-muted hover:text-ink"
            >
              ✕
            </button>
          </div>
          <p className="mt-2 text-[14px] leading-snug font-semibold text-ink">
            {activeIncident.properties.judul}
          </p>
          <p className="mt-1.5 text-[13px] text-ink-secondary">
            {activeIncident.properties.kecamatan} · {activeIncident.properties.faseSingkat}
          </p>
          <p className="mt-0.5 text-[13px] text-ink-muted">
            {activeIncident.properties.detailTkp}
          </p>
        </div>
      )}
    </div>
  );
}

interface MapboxCanvasProps {
  mapboxToken: string;
  theme: Theme;
  incidents: IncidentFeature[];
  clusters: ClustersGeoJSON;
  onSelectDistrict: (districtName: string) => void;
  userLocation: { lat: number; lon: number } | null;
  focusCoords: { lat: number; lon: number; zoom?: number } | null;
}

function MapboxCanvas({
  mapboxToken,
  theme,
  incidents,
  clusters,
  onSelectDistrict,
  userLocation,
  focusCoords,
}: MapboxCanvasProps) {
  const mapRef = useRef<MapRef | null>(null);
  const styleListenerCleanupRef = useRef<(() => void) | null>(null);
  const [appliedTheme, setAppliedTheme] = useState<Theme>(theme);
  const [styleReady, setStyleReady] = useState(false);
  const [popupIncident, setPopupIncident] = useState<IncidentFeature | null>(
    null
  );

  useEffect(() => {
    return () => {
      styleListenerCleanupRef.current?.();
      styleListenerCleanupRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (theme === appliedTheme || !styleReady) return;
    const frameId = window.requestAnimationFrame(() => {
      setStyleReady(false);
      setAppliedTheme(theme);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [theme, appliedTheme, styleReady]);

  const incidentCircleLayer = useMemo<LayerProps>(
    () => ({
      id: "incidents-circle",
      type: "circle",
      paint: {
        "circle-radius": [
          "interpolate",
          ["linear"],
          ["get", "bobot"],
          2,
          5.5,
          5,
          9,
        ],
        "circle-color": [
          "match",
          ["get", "tingkat"],
          "tinggi",
          "#C83226",
          "sedang",
          "#B45309",
          "#15803D",
        ],
        "circle-stroke-width": 1.5,
        "circle-stroke-color": appliedTheme === "dark" ? "#141417" : "#FFFFFF",
        "circle-opacity": 0.92,
      },
    }),
    [appliedTheme]
  );

  const incidentsGeoJson = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: incidents,
    }),
    [incidents]
  );

  useEffect(() => {
    if (!focusCoords || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [focusCoords.lon, focusCoords.lat],
      zoom: focusCoords.zoom ?? 13.4,
      duration: 900,
    });
  }, [focusCoords]);

  const handleMapClick = (event: MapMouseEvent) => {
    const feature = event.features?.[0];
    if (!feature) {
      setPopupIncident(null);
      return;
    }

    if (feature.layer?.id === "incidents-circle") {
      const eventId = feature.properties?.eventId;
      const found = incidents.find((f) => f.properties.eventId === eventId);
      if (found) {
        setPopupIncident(found);
        if (found.properties.kecamatan !== "Kota Bandung (Umum)") {
          onSelectDistrict(found.properties.kecamatan);
        }
      }
      return;
    }

    if (feature.layer?.id === "clusters-fill") {
      const kec = feature.properties?.kecamatanDominan;
      if (typeof kec === "string" && kec !== "Kota Bandung (Umum)") {
        onSelectDistrict(kec);
      }
    }
  };

  return (
    <Map
      ref={mapRef}
      mapboxAccessToken={mapboxToken}
      initialViewState={BANDUNG_VIEW}
      mapStyle={appliedTheme === "dark" ? DARK_MAP_STYLE : LIGHT_MAP_STYLE}
      styleDiffing={false}
      interactiveLayerIds={
        styleReady ? ["incidents-circle", "clusters-fill"] : undefined
      }
      onLoad={(evt) => {
        const map = evt.target;
        setStyleReady(true);
        styleListenerCleanupRef.current?.();
        const onStyleLoad = () => setStyleReady(true);
        map.on("style.load", onStyleLoad);
        styleListenerCleanupRef.current = () => {
          map.off("style.load", onStyleLoad);
        };
      }}
      onClick={handleMapClick}
      style={{ width: "100%", height: "100%" }}
    >
      <NavigationControl position="bottom-right" showCompass={false} />

      {styleReady && (
        <>
          <Source id="bandung-clusters" type="geojson" data={clusters}>
            <Layer {...CLUSTER_FILL_LAYER} />
            <Layer {...CLUSTER_LINE_LAYER} />
          </Source>

          <Source id="bandung-incidents" type="geojson" data={incidentsGeoJson}>
            <Layer {...incidentCircleLayer} />
          </Source>
        </>
      )}

      {userLocation && (
        <Marker
          longitude={userLocation.lon}
          latitude={userLocation.lat}
          anchor="center"
        >
          <span
            title="Lokasi Anda saat ini"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-civic/20"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-civic text-white shadow">
              <MapPin className="h-3 w-3" aria-hidden="true" />
            </span>
          </span>
        </Marker>
      )}

      {popupIncident && (
        <Popup
          longitude={popupIncident.geometry.coordinates[0]}
          latitude={popupIncident.geometry.coordinates[1]}
          anchor="bottom"
          onClose={() => setPopupIncident(null)}
          maxWidth="310px"
        >
          <div className="space-y-1.5">
            <Badge
              variant={tierBadgeVariant(popupIncident.properties.tingkat)}
              className="px-2 py-0.5 text-[12px]"
            >
              {TIER_STYLE[popupIncident.properties.tingkat].symbol}{" "}
              {popupIncident.properties.kategori}
            </Badge>
            <p className="text-[14px] leading-snug font-semibold text-ink">
              {popupIncident.properties.judul}
            </p>
            <p className="text-[13px] text-ink-secondary">
              {popupIncident.properties.kecamatan} ·{" "}
              {popupIncident.properties.faseSingkat}
            </p>
            <p className="text-[13px] text-ink-muted">
              {popupIncident.properties.detailTkp}
            </p>
            {popupIncident.properties.url && (
              <a
                href={popupIncident.properties.url}
                target="_blank"
                rel="noreferrer"
                className="inline-block pt-1 text-[13px] font-semibold text-civic-text hover:underline"
              >
                Baca sumber berita →
              </a>
            )}
          </div>
        </Popup>
      )}
    </Map>
  );
}

export function BandungMap({
  incidents,
  clusters,
  selectedDistrict,
  onSelectDistrict,
  userLocation,
  focusCoords,
}: BandungMapProps) {
  const { theme } = useTheme();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
  const mapEnabled = hasValidMapboxToken(mapboxToken);

  return (
    <div className="relative h-[460px] w-full overflow-hidden rounded-xl border border-ink/12 bg-map sm:h-[560px] lg:h-full lg:min-h-[600px]">
      {mapEnabled ? (
        isClient ? (
          <MapboxCanvas
            mapboxToken={mapboxToken}
            theme={theme}
            incidents={incidents}
            clusters={clusters}
            onSelectDistrict={onSelectDistrict}
            userLocation={userLocation}
            focusCoords={focusCoords}
          />
        ) : (
          <div className="h-full w-full bg-map" aria-hidden="true" />
        )
      ) : (
        <FallbackDaylightMap
          incidents={incidents}
          clusters={clusters}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={onSelectDistrict}
          userLocation={userLocation}
        />
      )}

      {/* Legenda ramah buta warna */}
      <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-ink/14 bg-surface/95 px-3.5 py-2 text-[13px] font-semibold shadow-sm backdrop-blur-sm">
        <span className="text-high">▲ Waspada Tinggi</span>
        <span className="text-medium">● Hati-Hati</span>
        <span className="text-low">■ Pantau Normal</span>
      </div>
    </div>
  );
}
