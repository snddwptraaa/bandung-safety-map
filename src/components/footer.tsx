import Link from "next/link";

import { BrandLogoMark } from "@/components/brand-logo";

export function Footer() {
  return (
    <footer className="border-t border-ink/12 bg-surface">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-5 text-[13px] text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="flex items-center gap-2">
          <BrandLogoMark className="h-6 w-6 shrink-0" size={24} />
          <span>
            <span className="font-semibold text-ink-secondary">
              Peta Aman Bandung (BILPS)
            </span>{" "}
            · Kelompok 6 Teknik Informatika UNIKOM 2026
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <span>Diolah dari 126 laporan berita terverifikasi tahun 2026</span>
          <Link
            href="/tips"
            className="font-medium text-civic-text underline-offset-4 hover:underline"
          >
            Kontak Darurat 110
          </Link>
        </div>
      </div>
    </footer>
  );
}
