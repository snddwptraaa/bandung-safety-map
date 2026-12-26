"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  TIER_STYLE,
  cn,
  exportDistrictsToCsv,
} from "@/lib/safety-utils";
import type { AlertTier, DistrictInfo } from "@/lib/types";

interface ScheduleViewProps {
  districts: DistrictInfo[];
  datasetYear: number;
  totalIncidents: number;
}

type TierFilter = "semua" | AlertTier;

function LevelBadge({ level }: { level: "Tinggi" | "Sedang" | "Rendah" }) {
  if (level === "Tinggi") {
    return (
      <Badge
        variant="destructive"
        className="h-9 w-full min-w-[74px] justify-center px-2"
      >
        Tinggi
      </Badge>
    );
  }
  if (level === "Sedang") {
    return (
      <Badge
        variant="medium"
        className="h-9 w-full min-w-[74px] justify-center px-2"
      >
        Sedang
      </Badge>
    );
  }
  return (
    <Badge
      variant="neutral"
      className="h-9 w-full min-w-[74px] justify-center px-2"
    >
      Rendah
    </Badge>
  );
}

export function ScheduleView({
  districts,
  datasetYear,
  totalIncidents,
}: ScheduleViewProps) {
  const [tierFilter, setTierFilter] = useState<TierFilter>("semua");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return districts.filter((d) => {
      if (tierFilter !== "semua" && d.tingkat !== tierFilter) return false;
      if (!q) return true;
      return (
        d.kecamatan.toLowerCase().includes(q) ||
        d.kategoriDominan.toLowerCase().includes(q)
      );
    });
  }, [districts, tierFilter, search]);

  const handleDownloadCsv = () => {
    const csv = exportDistrictsToCsv(filtered);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jadwal-kewaspadaan-bandung-${datasetYear}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-7 sm:px-8 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-[26px] leading-tight font-bold tracking-tight text-ink sm:text-[30px]">
            Kapan dan di mana Anda perlu lebih hati-hati?
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-secondary">
            Panduan waktu rawan berdasarkan {totalIncidents} laporan kejahatan
            jalanan Kota Bandung tahun {datasetYear}. Gunakan sebelum bepergian
            agar dapat memilih jam atau rute yang lebih aman.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleDownloadCsv}
          className="shrink-0"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Unduh Ringkasan (CSV)
        </Button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "semua", label: `Semua (${districts.length})` },
              { key: "tinggi", label: "▲ Waspada Tinggi" },
              { key: "sedang", label: "● Hati-Hati" },
              { key: "rendah", label: "■ Pantau Normal" },
            ] as const
          ).map((item) => {
            const active = tierFilter === item.key;
            return (
              <Button
                key={item.key}
                type="button"
                variant={active ? "default" : "outline"}
                aria-pressed={active}
                onClick={() => setTierFilter(item.key)}
                className={cn(
                  !active && "border-ink/18 font-medium text-ink-secondary"
                )}
              >
                {item.label}
              </Button>
            );
          })}
        </div>

        <div className="relative w-full md:max-w-[320px]">
          <label htmlFor="cari-jadwal-kecamatan" className="sr-only">
            Cari nama kecamatan
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            id="cari-jadwal-kecamatan"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama kecamatan..."
            className="pr-3 pl-10"
          />
        </div>
      </div>

      {/* Tabel Jadwal Kewaspadaan */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-ink/10 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-[18px] font-bold text-ink">
            Tingkat kerawanan menurut waktu
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-[13px]">
            <span className="font-semibold text-high">
              Tinggi (Hindari melintas sendiri)
            </span>
            <span className="font-semibold text-medium">
              Sedang (Tetap waspada)
            </span>
            <span className="font-medium text-ink-muted">
              Rendah (Relatif aman)
            </span>
          </div>
        </div>

        <Table className="min-w-[820px]">
          <TableHeader>
            <TableRow className="bg-subtle/55 hover:bg-subtle/55">
              <TableHead className="px-6">Kecamatan</TableHead>
              <TableHead className="text-center">Kejadian</TableHead>
              <TableHead className="px-2 text-center">Dini Hari</TableHead>
              <TableHead className="px-2 text-center">Pagi</TableHead>
              <TableHead className="px-2 text-center">Siang</TableHead>
              <TableHead className="px-2 text-center">Sore</TableHead>
              <TableHead className="px-2 text-center">Malam</TableHead>
              <TableHead className="px-6 text-right">Risiko Utama</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={8}
                  className="px-6 py-10 text-center text-[15px] text-ink-muted"
                >
                  Tidak ada kecamatan yang cocok dengan pencarian Anda.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((d) => {
                const st = TIER_STYLE[d.tingkat];
                return (
                  <TableRow key={d.kecamatan}>
                    <TableCell className="px-6">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[13px] font-bold"
                          style={{ color: st.color }}
                        >
                          {st.symbol}
                        </span>
                        <span className="text-[15px] font-semibold text-ink">
                          {d.kecamatan}
                        </span>
                      </div>
                      <p className="mt-0.5 pl-5 text-[13px] text-ink-muted">
                        {d.labelTingkat}
                      </p>
                    </TableCell>
                    <TableCell className="text-center font-mono text-[14px] font-semibold text-ink">
                      {d.totalInsiden}
                    </TableCell>
                    <TableCell className="px-2">
                      <LevelBadge level={d.jadwalWaktu.diniHari.tingkat} />
                    </TableCell>
                    <TableCell className="px-2">
                      <LevelBadge level={d.jadwalWaktu.pagi.tingkat} />
                    </TableCell>
                    <TableCell className="px-2">
                      <LevelBadge level={d.jadwalWaktu.siang.tingkat} />
                    </TableCell>
                    <TableCell className="px-2">
                      <LevelBadge level={d.jadwalWaktu.sore.tingkat} />
                    </TableCell>
                    <TableCell className="px-2">
                      <LevelBadge level={d.jadwalWaktu.malam.tingkat} />
                    </TableCell>
                    <TableCell className="px-6 text-right text-[14px] text-ink-secondary">
                      {d.kategoriDominan}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
