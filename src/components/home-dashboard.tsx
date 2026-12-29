"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  LocateFixed,
  Search,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import { BandungMap } from "@/components/map/bandung-map";
import { useTheme } from "@/components/theme-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  TIER_STYLE,
  cn,
  filterIncidents,
  findNearestDistrict,
} from "@/lib/safety-utils";
import type {
  AlertTier,
  BandungAnalytics,
  ClustersGeoJSON,
  DistrictInfo,
  IncidentsGeoJSON,
  TimeFilter,
} from "@/lib/types";

function tierBadgeVariant(tier: AlertTier): "high" | "medium" | "low" {
  if (tier === "tinggi") return "high";
  if (tier === "sedang") return "medium";
  return "low";
}

interface HomeDashboardProps {
  incidents: IncidentsGeoJSON;
  clusters: ClustersGeoJSON;
  analytics: BandungAnalytics;
}

const TIME_BUTTONS: Array<{
  key: TimeFilter;
  label: string;
  isWarn?: boolean;
}> = [
  { key: "semua", label: "Semua Waktu" },
  { key: "pagi_siang", label: "Pagi & Siang" },
  { key: "sore", label: "Sore" },
  { key: "malam_dinihari", label: "▲ Malam & Dini Hari", isWarn: true },
];

export function HomeDashboard({
  incidents,
  clusters,
  analytics,
}: HomeDashboardProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [query, setQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("semua");
  const [selectedName, setSelectedName] = useState<string>(
    analytics.districts[0]?.kecamatan ?? "Babakan Ciparay"
  );
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lon: number;
  } | null>(null);
  const [focusCoords, setFocusCoords] = useState<{
    lat: number;
    lon: number;
    zoom?: number;
  } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [districtCardOpen, setDistrictCardOpen] = useState(false);

  const filteredIncidents = useMemo(
    () => filterIncidents(incidents.features, timeFilter, query),
    [incidents.features, timeFilter, query]
  );

  const matchingDistricts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return analytics.districts
      .filter((d) => d.kecamatan.toLowerCase().includes(q))
      .slice(0, 5);
  }, [analytics.districts, query]);

  const selectedDistrict: DistrictInfo | null = useMemo(
    () =>
      analytics.districts.find((d) => d.kecamatan === selectedName) ??
      analytics.districts[0] ??
      null,
    [analytics.districts, selectedName]
  );

  const selectAndFocusDistrict = (name: string) => {
    const target = analytics.districts.find((d) => d.kecamatan === name);
    setSelectedName(name);
    if (target) {
      setFocusCoords({
        lon: target.centroid[0],
        lat: target.centroid[1],
        zoom: 13.4,
      });
    }
  };

  const handleCheckMyLocation = () => {
    setGpsStatus(null);
    if (!navigator.geolocation) {
      setGpsStatus(
        "Peramban Anda belum mendukung deteksi lokasi. Silakan ketik nama kecamatan atau jalan di kotak pencarian."
      );
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setUserLocation({ lat, lon });
        setFocusCoords({ lat, lon, zoom: 13.6 });

        const nearest = findNearestDistrict(lat, lon, analytics.districts);
        if (nearest) {
          setSelectedName(nearest.district.kecamatan);
          setGpsStatus(
            `Lokasi Anda berada paling dekat dengan Kec. ${nearest.district.kecamatan} (sekitar ${nearest.distanceKm} km dari pusat kecamatan).`
          );
        }
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        setGpsStatus(
          "Izin lokasi tidak diberikan. Tidak masalah — ketik nama kecamatan atau jalan di kotak pencarian untuk memeriksa area Anda."
        );
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const activeTierStyle = selectedDistrict
    ? TIER_STYLE[selectedDistrict.tingkat]
    : TIER_STYLE.rendah;

  const topThree = analytics.districts.slice(0, 3);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-8 sm:py-6">
      {/* Bar Pencarian, Filter Waktu & Cek Lokasi Saya */}
      <section
        aria-label="Pencarian wilayah dan filter waktu"
        className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="relative w-full lg:max-w-[490px]">
          <label htmlFor="cari-wilayah" className="sr-only">
            Cari kecamatan atau nama jalan
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            id="cari-wilayah"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kecamatan atau jalan (contoh: Dago, Kopo, Cicendo)..."
            className="h-[46px] pr-10 pl-10 text-[15px]"
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-1.5 h-8 w-8 -translate-y-1/2 rounded-md text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
          {matchingDistricts.length > 0 && (
            <div className="absolute top-full right-0 left-0 z-20 mt-1.5 rounded-lg border border-ink/15 bg-surface p-1.5 shadow-lg">
              {matchingDistricts.map((d) => {
                const st = TIER_STYLE[d.tingkat];
                return (
                  <button
                    key={d.kecamatan}
                    type="button"
                    onClick={() => {
                      selectAndFocusDistrict(d.kecamatan);
                      setQuery(d.kecamatan);
                    }}
                    className="flex min-h-[42px] w-full items-center justify-between rounded-md px-3 text-left text-[14px] hover:bg-subtle"
                  >
                    <span className="font-semibold text-ink">
                      {st.symbol} {d.kecamatan}
                    </span>
                    <span
                      className="text-[13px] font-medium"
                      style={{ color: st.textDark }}
                    >
                      {d.labelTingkat} · {d.totalInsiden} kejadian
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {TIME_BUTTONS.map((btn) => {
            const isActive = timeFilter === btn.key;
            return (
              <Button
                key={btn.key}
                type="button"
                variant={
                  isActive
                    ? btn.isWarn
                      ? "destructive"
                      : "secondary"
                    : "outline"
                }
                aria-pressed={isActive}
                onClick={() => setTimeFilter(btn.key)}
                className={cn(
                  "px-3.5",
                  isActive
                    ? btn.isWarn
                      ? "border border-high"
                      : "border border-ink bg-ink text-page hover:bg-ink/90"
                    : btn.isWarn
                    ? "border-high/45 text-high hover:bg-high-soft"
                    : "border-ink/18 font-medium text-ink-secondary"
                )}
              >
                {btn.label}
              </Button>
            );
          })}

          <Button
            type="button"
            onClick={handleCheckMyLocation}
            disabled={gpsLoading}
          >
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
            {gpsLoading ? "Mencari lokasi..." : "Cek Kecamatan Saya"}
          </Button>
        </div>
      </section>

      {gpsStatus && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2.5 rounded-lg border border-civic/30 bg-civic-soft px-4 py-3 text-[14px] text-ink"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-civic-text" aria-hidden="true" />
          <span>{gpsStatus}</span>
        </div>
      )}

      {/* Workspace Utama 65% Peta : 35% Panduan Warga */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)] lg:items-stretch">
        {/* Kiri 65%: Peta + Kartu Info Wilayah Terpilih */}
        <div className="relative flex flex-col gap-3">
          <BandungMap
            incidents={filteredIncidents}
            clusters={clusters}
            districts={analytics.districts}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={selectAndFocusDistrict}
            userLocation={userLocation}
            focusCoords={focusCoords}
          />

          {selectedDistrict && (
            <Card
              role="complementary"
              aria-label={`Informasi kewaspadaan Kecamatan ${selectedDistrict.kecamatan}`}
              className="overflow-hidden border-ink/15 p-0 shadow-sm lg:absolute lg:top-4 lg:right-4 lg:z-10 lg:w-[318px] lg:bg-surface/97 lg:backdrop-blur-sm"
            >
              <button
                type="button"
                onClick={() => setDistrictCardOpen((prev) => !prev)}
                aria-expanded={districtCardOpen}
                aria-controls="detail-wilayah-terpilih"
                className="min-h-[44px] w-full p-4 text-left transition-colors hover:bg-subtle/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-civic"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={tierBadgeVariant(selectedDistrict.tingkat)}>
                    {activeTierStyle.symbol} {selectedDistrict.labelTingkat}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-civic-text">
                    {districtCardOpen ? "Ringkas" : "Lihat detail"}
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        districtCardOpen && "rotate-180"
                      )}
                      aria-hidden="true"
                    />
                  </span>
                </div>
                <h2 className="mt-2 text-[19px] leading-snug font-bold tracking-tight text-ink">
                  {selectedDistrict.kecamatan}
                </h2>
                <p className="mt-0.5 text-[13px] text-ink-muted">
                  {selectedDistrict.totalInsiden} kejadian · Rawan{" "}
                  {selectedDistrict.jamRawanSingkat}
                </p>
              </button>

              <div
                id="detail-wilayah-terpilih"
                aria-hidden={!districtCardOpen}
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
                  districtCardOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                )}
              >
                <div className="overflow-hidden">
                  <div className="px-4 pb-4">
                    <Separator className="mb-3.5" />
                    <p className="text-[14px] leading-relaxed text-ink-secondary">
                      {selectedDistrict.ringkasanWarga}
                    </p>

                    <Separator className="my-3.5" />

                    <p className="text-[13px] font-semibold text-ink">
                      Saran untuk warga:
                    </p>
                    <ul className="mt-1.5 space-y-1.5 text-[13px] leading-relaxed text-ink-secondary">
                      {selectedDistrict.saranWarga.slice(0, 2).map((tip) => (
                        <li key={tip} className="flex gap-2">
                          <span className="font-bold text-ink-muted">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Kanan 35%: Panel Panduan & Ringkasan Warga */}
        <Card
          role="region"
          aria-label="Ringkasan dan waktu rawan"
          className="flex flex-col justify-between gap-5 p-6"
        >
          {/* Blok 1: Ringkasan 2026 */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-mono text-[30px] leading-none font-semibold text-ink">
                  {filteredIncidents.length}
                </p>
                <p className="mt-1.5 text-[13px] font-medium text-ink-secondary">
                  Kejadian tampil di peta
                </p>
              </div>
              <div>
                <p className="font-mono text-[30px] leading-none font-semibold text-high">
                  {analytics.highAlertDistrictCount}
                </p>
                <p className="mt-1.5 text-[13px] font-medium text-ink-secondary">
                  Kecamatan waspada tinggi
                </p>
              </div>
            </div>

            <div className="rounded-lg border-l-4 border-high bg-high-soft px-4 py-3 text-[14px] leading-snug font-semibold text-ink">
              Sekitar 7 dari 10 kejadian ({analytics.nightDawnPct}%) terjadi pada{" "}
              <span className="text-high">Malam &amp; Dini Hari</span>{" "}
              (18.30 – 05.00 WIB).
            </div>
          </div>

          <Separator />

          {/* Blok 2: Kapan waktu paling rawan? */}
          <div>
            <h2 className="text-[17px] font-bold text-ink">
              Kapan waktu paling rawan?
            </h2>
            <div className="mt-3 h-[168px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.timeDistribution}
                  layout="vertical"
                  margin={{ top: 0, right: 36, left: 0, bottom: 0 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={158}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: isDark ? "#F4F4F5" : "#171614",
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={16}>
                    {analytics.timeDistribution.map((entry) => (
                      <Cell
                        key={entry.key}
                        fill={
                          entry.isPeak
                            ? isDark
                              ? "#EF4444"
                              : "#C83226"
                            : isDark
                            ? "#71717A"
                            : "#8C857B"
                        }
                      />
                    ))}
                    <LabelList
                      dataKey="count"
                      position="right"
                      style={{
                        fill: isDark ? "#F4F4F5" : "#171614",
                        fontSize: 13,
                        fontWeight: 600,
                        fontFamily: "var(--font-mono), monospace",
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-1 text-[13px] text-ink-muted">
              {analytics.unknownTimeCount} berita sumber tidak mencantumkan jam kejadian.
            </p>
          </div>

          <Separator />

          {/* Blok 3: 3 wilayah paling perlu diwaspadai */}
          <div className="space-y-3">
            <h2 className="text-[17px] font-bold text-ink">
              3 wilayah paling perlu diwaspadai
            </h2>
            <div className="divide-y divide-ink/10">
              {topThree.map((d) => {
                const isSelected = selectedDistrict?.kecamatan === d.kecamatan;
                return (
                  <button
                    key={d.kecamatan}
                    type="button"
                    onClick={() => selectAndFocusDistrict(d.kecamatan)}
                    className={cn(
                      "flex w-full flex-col gap-0.5 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-subtle",
                      isSelected && "bg-subtle/80"
                    )}
                  >
                    <span className="flex w-full items-center justify-between gap-2">
                      <span className="text-[15px] font-semibold text-ink">
                        <span className="text-high">{d.simbol}</span>{" "}
                        {d.kecamatan}
                      </span>
                      <span className="font-mono text-[13px] font-semibold text-high">
                        {d.totalInsiden} kejadian
                      </span>
                    </span>
                    <span className="text-[13px] text-ink-secondary">
                      Rawan: {d.jamRawanSingkat} · Risiko: {d.kategoriDominan}
                    </span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/jadwal"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-semibold text-civic-text hover:underline"
            >
              Lihat jadwal jam rawan semua kecamatan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
