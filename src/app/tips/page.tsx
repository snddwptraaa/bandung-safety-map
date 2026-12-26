import {
  Ambulance,
  Clock,
  Lock,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { Card } from "@/components/ui/card";

const TIPS_SECTIONS = [
  {
    icon: Clock,
    title: "Saat bepergian malam & dini hari",
    points: [
      "Usahakan tidak berkendara sendiri di atas pukul 22.00 WIB, terutama di jalan yang minim penerangan.",
      "Bila harus pulang malam, pilih jalan utama yang ramai dan beri tahu rute atau perkiraan tiba kepada keluarga.",
      "Kurangi kecepatan di persimpangan sepi dan hindari berhenti terlalu lama di pinggir jalan gelap.",
    ],
  },
  {
    icon: Lock,
    title: "Parkir aman untuk mencegah pencurian motor",
    points: [
      "Selalu gunakan kunci ganda (kunci cakram atau gembok tambahan) meski hanya parkir sebentar.",
      "Pilih tempat parkir resmi, terang, dan terpantau kamera CCTV atau petugas keamanan.",
      "Jangan tinggalkan STNK, kunci cadangan, atau barang berharga di dalam bagasi motor.",
    ],
  },
  {
    icon: ShieldAlert,
    title: "Waspada jambret & perampasan di jalan",
    points: [
      "Hindari bermain ponsel sambil berjalan di tepi jalan atau menaruh ponsel di dudukan stang yang mudah diraih.",
      "Gendong tas di bagian depan tubuh dan pilih sisi trotoar yang jauh dari arah laju kendaraan.",
      "Jika merasa diikuti pengendara lain, segera arahkan kendaraan ke tempat ramai seperti minimarket atau pos polisi.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Jika mengalami atau melihat kejadian",
    points: [
      "Utamakan keselamatan diri terlebih dahulu — jangan mengejar pelaku yang membawa senjata tajam.",
      "Catat ciri penting bila aman dilakukan: waktu kejadian, nama jalan, warna/jenis kendaraan pelaku.",
      "Segera hubungi Polisi 110 (bebas pulsa) atau datangi kantor polsek/polrestabes terdekat.",
    ],
  },
];

export default function TipsPage() {
  return (
    <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-7 sm:px-8 sm:py-10">
      <div className="max-w-2xl">
        <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink sm:text-[32px]">
          Langkah aman untuk warga &amp; kontak darurat
        </h1>
        <p className="mt-2.5 text-[16px] leading-relaxed text-ink-secondary">
          Panduan praktis sehari-hari agar Anda dan keluarga tetap tenang saat
          beraktivitas di Kota Bandung, terutama pada malam dan dini hari.
        </p>
      </div>

      {/* Kontak Darurat Utama */}
      <section
        aria-label="Kontak darurat penting"
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        <a
          href="tel:110"
          className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-civic"
        >
          <Card className="flex h-full flex-col justify-between border-civic/35 bg-civic-soft p-5 transition-colors hover:bg-civic/15">
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold text-civic-text">
                Layanan Polisi 24 Jam
              </span>
              <Phone className="h-5 w-5 text-civic-text" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-[32px] font-bold text-ink">110</p>
            <p className="mt-1 text-[14px] text-ink-secondary">
              Bebas pulsa seluruh Indonesia — ketuk untuk langsung menelepon.
            </p>
          </Card>
        </a>

        <a
          href="tel:119"
          className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-civic"
        >
          <Card className="flex h-full flex-col justify-between border-ink/15 p-5 transition-colors hover:bg-subtle/60">
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold text-high">
                Gawat Darurat Medis
              </span>
              <Ambulance className="h-5 w-5 text-high" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-[32px] font-bold text-ink">119</p>
            <p className="mt-1 text-[14px] text-ink-secondary">
              Layanan ambulans &amp; pertolongan darurat medis 24 jam.
            </p>
          </Card>
        </a>

        <Card className="flex flex-col justify-between border-ink/15 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-semibold text-ink-secondary">
              Polrestabes Bandung
            </span>
            <MapPin className="h-5 w-5 text-ink-secondary" aria-hidden="true" />
          </div>
          <p className="mt-3 text-[18px] font-bold text-ink">
            Jl. Merdeka No. 18–20
          </p>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Babakan Ciamis, Kec. Sumur Bandung, Kota Bandung.
          </p>
        </Card>
      </section>

      {/* 4 Kartu Panduan Praktis */}
      <section
        aria-label="Panduan keselamatan harian"
        className="grid grid-cols-1 gap-5 md:grid-cols-2"
      >
        {TIPS_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          return (
            <Card key={sec.title} className="p-6">
              <article>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-subtle text-ink">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-[18px] font-bold text-ink">{sec.title}</h2>
                </div>
                <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink-secondary">
                  {sec.points.map((pt) => (
                    <li key={pt} className="flex gap-2.5">
                      <span className="font-bold text-civic-text">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Card>
          );
        })}
      </section>

      {/* Tentang Platform */}
      <Card className="p-6">
        <section>
          <h2 className="text-[18px] font-bold text-ink">
            Tentang Peta Aman Bandung
          </h2>
          <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-secondary">
            Platform ini dikembangkan oleh{" "}
            <span className="font-semibold text-ink">
              Kelompok 6 Program Studi Teknik Informatika UNIKOM (2026)
            </span>{" "}
            untuk membantu masyarakat Bandung mengenali pola waktu dan area yang
            perlu lebih diwaspadai. Seluruh ringkasan diolah dari 126 laporan
            berita kriminalitas terverifikasi tahun 2026 sehingga bersifat
            informatif dan bukan pengganti laporan resmi kepolisian.
          </p>
        </section>
      </Card>
    </div>
  );
}
