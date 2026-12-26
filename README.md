<div align="center">
  <img src="./public/logo-peta-aman.svg" alt="Logo Peta Aman Bandung" width="56" height="56" />
  <h1>Peta Aman Bandung</h1>
  <p>
    <strong>bandung-safety-map</strong> — Peta dan panduan jadwal waktu rawan kejahatan jalanan Kota Bandung tahun 2026 yang ramah untuk masyarakat semua usia.
  </p>
</div>

---

## Fitur Utama

- **Peta Wilayah (`/`)**
  - Peta interaktif berbasis **Mapbox GL JS** yang menampilkan **9 zona klaster kerawanan** (hasil pengelompokan spasial DBSCAN `eps=1.5 km, min_samples=3`) dan **126 titik kejadian terverifikasi tahun 2026**.
  - Pencarian nama kecamatan atau jalan, serta filter cepat 4 fase waktu (*Semua Waktu*, *Pagi & Siang*, *Sore*, *Malam & Dini Hari*).
  - Fitur **Cek Kecamatan Saya** berbasis GPS peramban untuk mengetahui wilayah terdekat dari posisi pengguna.
  - Kartu informasi & saran keselamatan warga per kecamatan serta grafik distribusi waktu rawan (**73,7%** kejadian tercatat pada **Malam & Dini Hari**).
  - Tetap dapat digunakan tanpa token Mapbox melalui **peta SVG cadangan lokal**.

- **Jam Rawan & Wilayah (`/jadwal`)**
  - Matriks tingkat kerawanan **27 kecamatan** pada 5 fase waktu (*Dini Hari*, *Pagi*, *Siang*, *Sore*, *Malam*).
  - Filter berdasarkan tingkat kewaspadaan, pencarian kecamatan/risiko utama, dan **unduh ringkasan CSV**.

- **Tips Aman & Darurat (`/tips`)**
  - Panduan praktis keselamatan harian (bepergian malam, parkir aman, waspada jambret, dan langkah saat melihat kejadian).
  - Akses cepat panggilan darurat **110** (Polisi) dan **119** (Medis) serta alamat Polrestabes Bandung.

- **Ramah Semua Usia & Aksesibel**
  - Bahasa Indonesia sederhana tanpa istilah teknis yang membingungkan.
  - Dukungan **Mode Terang (*Warm Daylight*)** dan **Mode Gelap (*Warm Obsidian*)** yang tersimpan di `localStorage` serta otomatis menyinkronkan peta dasar Mapbox (`light-v11` / `dark-v11`).
  - Target tombol minimal `44px` dan indikator status ramah buta warna (kombinasi warna + bentuk `▲`, `●`, `■`).

## Teknologi

- **Framework:** Next.js 16 (App Router, Cache Components), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, shadcn/ui (Radix UI), Lucide Icons
- **Peta & Geospasial:** Mapbox GL JS (`react-map-gl`), Turf.js (`@turf/distance`)
- **Visualisasi & Validasi:** Recharts, Zod

## Struktur Direktori

```text
.
├── public/
│   ├── data/                  # Dataset GeoJSON & ringkasan analitik 2026
│   ├── logo-peta-aman.svg     # Emblem vektor
│   ├── logo-peta-aman.png     # Emblem PNG 512×512
│   └── logo-peta-aman-wordmark.svg
├── src/
│   ├── app/                   # Halaman (/, /jadwal, /tips), icon.svg, favicon.ico, apple-icon.png
│   ├── components/
│   │   ├── map/               # Komponen Mapbox & peta SVG cadangan
│   │   ├── ui/                # Komponen dasar shadcn/ui (Button, Card, Badge, Table, Sheet, dll.)
│   │   ├── brand-logo.tsx     # Logo aplikasi
│   │   ├── navbar.tsx         # Navigasi desktop & seluler + toggle Mode Gelap
│   │   └── theme-provider.tsx # Pengelola tema terang/gelap
│   └── lib/                   # Tipe data, pemuat dataset, utilitas filter & CSV
├── .env.local.example         # Contoh konfigurasi token Mapbox
├── components.json            # Konfigurasi shadcn/ui
└── package.json
```

## Menjalankan Secara Lokal

### Prasyarat
- Node.js 20+
- `pnpm`

### Langkah-langkah

```bash
git clone https://github.com/snddwptraaa/bandung-safety-map.git
cd bandung-safety-map
pnpm install
```

Salin file contoh environment lalu isi token publik Mapbox Anda:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your_mapbox_public_token_here
```

> **Catatan:** Anda bisa mendapatkan token publik gratis di [account.mapbox.com/access-tokens](https://account.mapbox.com/access-tokens/). Jika `.env.local` belum diisi, aplikasi tetap berjalan menggunakan peta SVG cadangan lokal.

Jalankan server pengembangan:

```bash
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000) di peramban.

### Perintah Lain

```bash
pnpm lint    # Pemeriksaan ESLint
pnpm build   # Build produksi & type checking
pnpm start   # Menjalankan hasil build produksi
```

## Deploy ke Vercel

1. Masuk ke [vercel.com](https://vercel.com), klik **Add New → Project**, lalu import repositori **`snddwptraaa/bandung-safety-map`**.
2. Biarkan **Framework Preset** di **Next.js** dan **Root Directory** di default (`./`).
3. Pada bagian **Environment Variables**, tambahkan:
   - **Name:** `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`
   - **Value:** token publik Mapbox Anda (berawalan `pk.`)
4. Klik **Deploy**.

> **Saran keamanan:** Setelah domain `.vercel.app` aktif, atur **URL Restrictions** pada token Mapbox Anda di dashboard Mapbox agar hanya dapat dipakai oleh domain produksi Anda dan `http://localhost:3000/*`.

## Kredit & Catatan Data

Dikembangkan oleh **Kelompok 6 Program Studi Teknik Informatika UNIKOM (2026)**. Seluruh ringkasan diolah dari **126 laporan berita kriminalitas terverifikasi tahun 2026**, bersifat informatif untuk meningkatkan kewaspadaan masyarakat, dan bukan pengganti laporan resmi kepolisian.
