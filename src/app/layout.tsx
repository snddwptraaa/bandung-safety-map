import type { Metadata } from "next";
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";

import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "Peta Aman Bandung",
  title: "Peta Aman Bandung — Informasi Kewaspadaan Warga",
  description:
    "Peta dan jadwal waktu rawan kejahatan jalanan Kota Bandung tahun 2026 yang mudah dipahami oleh masyarakat semua usia.",
};

const THEME_INIT_SCRIPT = `(() => {
  try {
    if (localStorage.getItem("peta-aman-theme") === "dark") {
      document.documentElement.classList.add("dark");
    }
  } catch {}
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col bg-page text-ink">
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-civic focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Langsung ke konten utama
        </a>
        <ThemeProvider>
          <Navbar />
          <main id="konten-utama" className="flex-1">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
