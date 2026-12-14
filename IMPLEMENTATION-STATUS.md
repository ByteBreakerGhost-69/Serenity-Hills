# IMPLEMENTATION STATUS — Serenity Hills

Diperbarui: 2026-12-14 · Status: **SEBAGIAN** (seluruh P0 dan sebagian besar P1 berjalan; sisa pekerjaan di bawah menunggu data/keputusan pemilik)

## Deployment (2026-12-14)

- Produksi: https://serenity-hills-phi.vercel.app (Vercel, paket Hobby, disetujui pemilik).
- Setiap push ke `main` otomatis men-deploy ulang.
- Diverifikasi di situs live: 10/10 tes E2E (`E2E_BASE_URL=https://serenity-hills-phi.vercel.app npx playwright test`) lulus.
- Paket Hobby hanya untuk pemakaian non-komersial; pemasaran properti sungguhan memerlukan paket berbayar.
- Rate-limit formulir berbasis memori per instance serverless; ganti sebelum menyambungkan pengiriman nyata.

## Fase visual 1 — pencahayaan & material (2026-12-14, live)

- Langit prosedural + environment map dari langit yang sama; tone mapping Khronos PBR Neutral; bayangan PCF lembut; bayangan kontak.
- Material permukaan prosedural (`src/features/scene/materials.ts`): plester, batu, genteng, kayu, paving, rumput, aspal; kaca ber-Fresnel; air dengan pantulan langit.
- Tidak ada model, aset eksternal, atau dependensi baru. Geometri & interaksi tidak berubah. 12 render galeri dibuat ulang.
- Belum fotorealistik: pohon/palem, furnitur, tangga, dan massing kawasan masih geometri sederhana (fase 2–4).

## Cara menjalankan

```bash
npm install
npm run dev                 # http://localhost:3000
npm run lint                # ESLint (next/core-web-vitals + typescript)
npm run typecheck           # tsc --noEmit
npm run test                # Vitest: 25 tes unit & komponen
npm run build               # build produksi
npx playwright test         # 10 tes E2E terhadap `npm run start` port 3100 (butuh build)
node scripts/capture-renders.mjs   # buat ulang render galeri (dev server harus berjalan)
node scripts/measure-perf.mjs http://localhost:3200   # ukur payload/LCP lokal pada server produksi
```

Stack terpasang (dari lockfile): Next.js 16.5.1 (App Router, Turbopack) · React 19.3.1 · TypeScript 5.9.3 · Tailwind CSS 4.3.5 · three 0.187.0 · @react-three/fiber 9.8.2 · @react-three/drei 10.7.9 · motion 15.0.2 · zod 4.6.7 · lucide-react · Vitest 5.1.2 · Playwright 1.66.0. Alasan pemilihan: `docs/16-assumptions-risks-decisions.md` §6.

## Fitur yang berfungsi (diuji)

| Modul | Rute | Yang bekerja |
|---|---|---|
| Homepage | `/` | Hero sinematik: poster render tampil dulu (LCP), lalu scene 3D villa dimuat saat idle dengan drift kamera + tombol jeda; proposisi, ringkasan kawasan + komposisi lahan, featured villa, alur jelajah, fasilitas, lanskap, CTA |
| Estate overview | `/estate` | Ringkasan konsep, angka berstatus konsep, komposisi lahan, kartu 10 distrik |
| Masterplan interaktif | `/estate/masterplan` | SVG 2D: pan (drag/1 jari), pinch, zoom tombol/keyboard/Ctrl+scroll, reset, pilih distrik (klik peta atau daftar DOM), hover preview, panel detail animasi, Escape menutup, layer Distrik/Jalan/Air/Fasilitas, filter kategori di legenda, URL `?distrik=` & `?mode=3d`. **Kawasan 3D**: massing distrik dari geometri yang sama, ±900 bangunan & ±1.500 pohon ter-instance, pilih distrik → kamera terbang, label terproyeksi, cahaya pagi/siang/senja, jeda animasi |
| Distrik | `/estate/districts/[slug]` (10) | Deskripsi, peta mini tersorot, angka indikatif, hunian & fasilitas terkait, distrik berikutnya |
| Fasilitas | `/estate/amenities` | Navigasi kategori, kartu berstatus "Rencana konsep", tautan ke masterplan |
| Katalog hunian | `/residences`, `/residences/villas|townhouses|apartments` | Filter kategori + "hanya dengan 3D", empty state, tanpa harga/stok fiktif |
| Detail villa | `/residences/private-villa` | Fakta dari blueprint dengan status, galeri, **penjelajah 3D + denah** |
| Penjelajah villa 3D | `#jelajah` & `/residences/private-villa/explore` | Orbit/zoom/pan terbatas, preset Isometrik/Depan/Samping/Belakang/Atas, tombol putar & zoom (aksesibel), Rumah utuh / Lantai 1 / Lantai 2 (potongan dengan transisi), Potongan (atap & dinding L2 dipotong), Urai (exploded), label ruang, klik ruang di 3D, cahaya pagi/siang/senja (jendela menyala), kualitas Otomatis/Tinggi/Seimbang/Ringan + PerformanceMonitor, jeda animasi air/angin, reset, URL `?lantai=&ruang=` |
| Denah 2D | dalam penjelajah | Lantai 1/2 (tab, panah kiri/kanan), pan/zoom/pinch/fit, ruang dapat dipilih dengan klik/Tab+Enter, bayangan L1 di L2, legenda, lightbox blueprint asli dengan zoom |
| Sinkronisasi | — | Direktori ruang (DOM) ↔ model 3D ↔ denah 2D memakai ID ruang yang sama (`GF-DINING`, `FF-PRIMARY-BEDROOM`, …); diuji e2e |
| Fallback | — | Tanpa WebGL (`?webgl=0` untuk uji): poster + pesan, direktori & denah tetap penuh; context loss → pesan + "Coba muat ulang 3D"; error boundary; status loading jujur (tanpa progress palsu) |
| Lifestyle | `/lifestyle` | Lanskap, rekreasi, arah keberlanjutan tanpa klaim |
| Galeri | `/gallery` | Filter 5 kategori, lightbox (panah, Escape, focus trap), sumber & lisensi tiap gambar, `?foto=` |
| Story / FAQ | `/story`, `/faq` | Prinsip, tabel status proyek; accordion FAQ aksesibel dengan status |
| Inquiry | `/contact`, `/api/inquiry` | Validasi zod klien + server, fokus ke field error pertama, loading, error jaringan, honeypot, rate-limit sederhana; hasil **"Demo: formulir belum terhubung ke tim proyek"** — tidak mengirim/menyimpan data |
| Privasi, 404, SEO | `/privacy`, 404, `sitemap.xml`, `robots.txt`, OG image | Metadata, canonical per rute, OG image dinamis, `lang="id"` |

Aksesibilitas: skip link, landmark, heading berurutan, focus-visible, menu mobile dengan focus trap & Escape, semua kontrol ikon punya nama, status tidak hanya warna (chip berteks), live region untuk pilihan ruang/distrik, `prefers-reduced-motion` (Motion `reducedMotion="user"`, kamera tanpa transisi, animasi ambient mati), scroll halaman tidak dibajak kanvas.

## Verifikasi (hasil aktual, 2026-12-14)

- `npm run lint` — lulus, 0 masalah.
- `npm run typecheck` — lulus.
- `npm run test` — 25/25 lulus (integritas data & relasi, ID ruang docs/06, reducer penjelajah, validasi formulir, format, pan/zoom, komponen denah/direktori/FAQ/status).
- `npm run build` — lulus, 35 halaman.
- `npx playwright test` — 10/10 lulus: semua rute 200 tanpa error konsol, Journey 1 (beranda→masterplan→distrik→villa), masterplan layer/filter/3D, Journey 2 (villa→L2→ruang→denah sinkron, denah→3D, reset/potongan/cahaya/kamera, lightbox), fallback tanpa WebGL, Journey 4 (form invalid→valid demo), API 422/202, galeri + lightbox keyboard, reduced motion, mobile (Pixel 7: tanpa overflow horizontal, menu, pilih ruang).
- Browser (panel Claude, Chromium): desktop 1440×900 & mobile 375×812 diperiksa secara visual untuk beranda, masterplan 2D/3D, villa, denah, galeri, kontak.
- Payload lokal (build produksi, belum dikompresi): beranda ±1,7 MB JS setelah scene hero dimuat (±0,65 MB tanpa 3D), halaman tanpa 3D ±0,65 MB; modul 3D (three/fiber/drei) ±1,1 MB dimuat lazy. LCP lokal 0,2–0,9 s. **Lighthouse/Core Web Vitals lapangan belum diukur.**

## Bug yang ditemukan & diperbaiki saat QA

1. Menu mobile tidak terlihat di halaman selain beranda — `backdrop-filter` header menjadi containing block elemen `fixed`; menu dipindah keluar `<header>`.
2. Gambar lightbox tidak dimuat (lazy-load di dalam modal) — kini `loading="eager"`.
3. Error "synchronously unmount a root" dari drei `<Html>` — diganti overlay DOM terproyeksi via `useFrame` (tanpa setState per frame).
4. Turbopack dev server pernah crash (bug internal Turbopack); pulih setelah menghapus `.next`.

## Keterbatasan & placeholder (jujur)

- **Model villa = visualisasi konseptual** dari gambar raster: posisi ruang perkiraan, tinggi lantai/atap/dinding adalah asumsi pemodelan (docs/16 D4–D5); bukan BIM, tidak untuk pengukuran. Interior hanya furnitur balok representatif.
- **Masterplan & kawasan 3D ilustratif**: tata letak distrik, jalan, air dibuat pada grid lokal dari angka studi konsep; bukan survei/koordinat.
- Townhouse & apartemen: belum ada desain unit — tidak ada denah/3D (ditandai jelas).
- Gambar galeri adalah render model low-poly orisinal (bukan fotorealistik). Belum ada foto/render resmi.
- Ketidaksesuaian blueprint (4+1 kamar tidur vs denah 3+1, posisi void, jumlah tangga, cakupan ±650 m²) ditampilkan di halaman villa dan menunggu jawaban pemilik.
- Formulir: mode demo; tidak ada penyedia pengiriman. Kontak resmi, lokasi, identitas pengembang, harga: tidak ditampilkan.
- Belum diuji di Safari/Firefox/perangkat mobile fisik; e2e hanya Chromium.
- Peringatan konsol non-kritis dari pustaka: `THREE.Clock` deprecated (internal R3F).
- Rute `/capture` hanya untuk pembuatan render di development (404 pada build produksi).

## Keputusan yang memerlukan pemilik

1. Konfirmasi/koreksi pembacaan blueprint & ketidaksesuaiannya; idealnya berikan DWG/PDF berdimensi atau model 3D arsitek.
2. Persetujuan arah visual (palet, Cormorant Garamond + Manrope, gaya render low-poly) atau penyediaan render resmi.
3. Penyedia & kebijakan privasi untuk formulir (email/CRM/WhatsApp), retensi data.
4. Fakta publik: lokasi, identitas pengembang, kontak, status perizinan, nama distrik final.
5. Domain kustom — saat ini memakai domain bawaan Vercel.

## Milestone berikutnya yang disarankan

1. Begitu ada gambar berdimensi: ganti `rect` perkiraan di `src/content/villa.ts` dengan data terverifikasi (denah & 3D otomatis ikut).
2. Uji lintas browser (Safari iOS, Firefox) dan Lighthouse pada hosting staging.
3. Model villa fidelitas lebih tinggi (GLB terkompresi) dan tur kamera terpandu.
4. Integrasi formulir nyata setelah penyedia disetujui.

## File penting

- Data: `src/content/{types,estate,villa,residences,gallery,site}.ts`
- Villa: `src/features/villa/{VillaExplorer,VillaCanvas,VillaModel,VillaLandscape,villa-geometry,FloorPlanSvg,FloorPlanViewer,RoomDirectory,explorer-state}.ts(x)`
- Masterplan: `src/features/masterplan/{MasterplanExplorer,MasterplanSvg,EstateCanvas,estate-geometry,DistrictMiniMap}.ts(x)`
- Scene bersama: `src/features/scene/{SceneLighting,Trees,Water,SceneShell,quality,geometry}.ts(x)`
- Form: `src/lib/validation/inquiry.ts`, `src/app/api/inquiry/route.ts`, `src/features/contact/InquiryForm.tsx`
- Tes: `src/__tests__/*`, `tests/e2e/*`, `playwright.config.ts`
- Aset & lisensi: `project-data/asset-manifest.json`
