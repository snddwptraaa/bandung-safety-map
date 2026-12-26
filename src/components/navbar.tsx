"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Phone, Sun } from "lucide-react";
import { useState } from "react";

import { BrandLogoMark } from "@/components/brand-logo";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Peta Wilayah" },
  { href: "/jadwal", label: "Jam Rawan & Wilayah" },
  { href: "/tips", label: "Tips Aman" },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <header className="sticky top-0 z-30 border-b border-ink/12 bg-surface">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg py-1"
          onClick={() => setMenuOpen(false)}
        >
          <BrandLogoMark className="h-10 w-10 shrink-0" />
          <span className="flex flex-col leading-tight">
            <span className="text-[17px] font-bold tracking-tight text-ink">
              Peta Aman Bandung
            </span>
            <span className="text-[13px] text-ink-muted">
              Informasi kewaspadaan warga · 2026
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex h-[68px] items-center text-[15px] transition-colors",
                  isActive
                    ? "font-semibold text-civic-text"
                    : "font-medium text-ink-secondary hover:text-ink"
                )}
              >
                {item.label}
                {isActive && (
                  <span className="absolute right-0 bottom-0 left-0 h-[2.5px] bg-civic" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? "Ubah ke mode terang" : "Ubah ke mode gelap"}
            className="hidden px-3.5 sm:inline-flex"
            suppressHydrationWarning
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-medium" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
            )}
            <span suppressHydrationWarning>
              {isDark ? "Mode Terang" : "Mode Gelap"}
            </span>
          </Button>

          <Button
            variant="outline"
            asChild
            className="hidden sm:inline-flex"
          >
            <a href="tel:110">
              <Phone className="h-4 w-4 text-high" aria-hidden="true" />
              Darurat 110
            </a>
          </Button>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
                className="md:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>

            <SheetContent side="right" className="md:hidden">
              <SheetHeader>
                <SheetTitle>Menu Navigasi</SheetTitle>
                <SheetDescription className="sr-only">
                  Pilih halaman Peta Aman Bandung
                </SheetDescription>
              </SheetHeader>

              <nav
                aria-label="Navigasi seluler"
                className="flex flex-1 flex-col gap-1.5 p-4"
              >
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-[48px] items-center rounded-lg px-3 text-[16px] transition-colors",
                        isActive
                          ? "bg-civic-soft font-semibold text-civic-text"
                          : "font-medium text-ink-secondary hover:bg-subtle hover:text-ink"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}

                <Separator className="my-2.5" />

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={toggleTheme}
                  aria-pressed={isDark}
                  aria-label={
                    isDark ? "Ubah ke mode terang" : "Ubah ke mode gelap"
                  }
                  className="w-full justify-start border-ink/18 px-3"
                  suppressHydrationWarning
                >
                  {isDark ? (
                    <Sun className="h-4 w-4 text-medium" aria-hidden="true" />
                  ) : (
                    <Moon
                      className="h-4 w-4 text-ink-secondary"
                      aria-hidden="true"
                    />
                  )}
                  <span suppressHydrationWarning>
                    {isDark ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}
                  </span>
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  asChild
                  className="mt-1.5 w-full border-high/35 bg-high-soft text-high hover:bg-high/15"
                >
                  <a href="tel:110">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Hubungi Polisi Darurat 110
                  </a>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
