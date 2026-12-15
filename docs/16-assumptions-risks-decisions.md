# 16 — Assumptions, Risks, Decisions & Open Questions

## 1. Current assumptions

1. Project name is Serenity Hills Premium Estate.
2. The primary deliverable is a public-facing immersive website.
3. The website is initially in Bahasa Indonesia.
4. A concept summary suggests approximately 120 ha and about 2,300 units; this is unverified and must stay labelled concept.
5. A single reference villa blueprint is available, showing a 30 × 40 m plot, approximately 650 m² building area, and two floors.
6. No confirmed official site boundary, CAD/BIM model, geospatial file, pricing feed, inventory system, company profile, or contact endpoint is included in this package.
7. The first release can run from static typed data.

## 2. Key risks

| Risk | Impact | Mitigation |
|---|---|---|
| Raster plan lacks room dimensions | False precision in 3D/plan | Use approximate geometry and visible status note |
| Estate boundary not verified | Misleading map | Keep illustrative boundary and conceptual labels |
| High-detail 3D asset too heavy | Slow/poor UX | LOD, compression, lazy load, fallback |
| Asset licensing unclear | Legal/brand risk | Asset manifest and per-asset verification |
| Too many animations | GPU/battery drain | Motion budget, pause, reduced motion, quality presets |
| Mobile WebGL limitations | Lost mobile visitors | Mobile Lite mode and 2D alternative |
| Fake project facts | Trust/legal issue | Status taxonomy and owner approval |
| Inquiry endpoint missing | False submission claims | Demo state until real endpoint connected |

## 3. Decisions to make during discovery

- Keep or revise recommended Next.js + R3F stack after repo audit.
- Decide whether masterplan begins as SVG/Canvas 2D or 3D-first with 2D equivalent.
- Decide whether to build the villa model from scratch, commission it, or use an approved existing asset.
- Decide if a CMS is necessary at launch.
- Decide hosting and asset CDN after model size and runtime requirements are measured.

## 4. Owner questions before production

- What is the actual land location and surveyed boundary?
- Is there an approved site plan (PDF, DWG, DXF, RVT, IFC, GIS) beyond the concept image?
- Are 120 ha, 2,300 units, and the unit mix approved facts or only research assumptions?
- Which facilities are confirmed, planned, or aspirational?
- Are the 30 × 40 m villa and approximately 650 m² building data final?
- Are official floor dimensions, elevations, sections, and 3D source files available?
- What are the official logo, typography, brand colors, developer identity, address, phone, and email?
- Should the site include pricing, inventory, booking, or CRM integration?
- Where should inquiry form submissions go, and what privacy/retention terms apply?
- Which languages are needed at launch?

## 5. Content confidence rule

When uncertain, show less. A clean “Informasi ini masih dalam tahap konsep” is better than a fabricated precise answer. Never convert a design assumption into a confirmed marketing claim.


## 6. Decision log — implementasi 2026-12-14

| # | Keputusan | Alasan |
|---|---|---|
| D1 | Stack: Next.js 16.5 (App Router, Turbopack), React 19.3, TypeScript 5.9, Tailwind CSS 4.3, three 0.187 + @react-three/fiber 9.8 + drei 10.7, motion 15, zod 4, Vitest 5, Playwright 1.66. | Repo greenfield; sesuai baseline docs/08. Versi dari lockfile nyata. TypeScript 7 tidak dipakai karena eslint-config-next mensyaratkan < 6.1. |
| D2 | Masterplan dimulai sebagai SVG 2D ilustratif + kawasan 3D massing dari geometri yang sama. | Satu sumber data (`src/content/estate.ts`) untuk 2D dan 3D; 2D tetap tersedia tanpa WebGL. |
| D3 | ~~Villa 3D dibangun prosedural (tanpa GLB eksternal)~~ **Digantikan D11.** dari data ruang `src/content/villa.ts`. | Tidak ada model berlisensi yang cocok; denah 2D & model 3D berbagi ID ruang sehingga sinkronisasi dapat diuji. |
| D4 | ~~Asumsi pemodelan (konseptual): plinth 0,45 m, tinggi lantai 1 = 4,0 m, lantai 2 = 3,6 m, kenaikan atap 3,6 m, tebal dinding 0,2 m.~~ **Digantikan D13.** | Blueprint hanya memberi catatan grafis ±12,50 m. Angka ini TIDAK ditampilkan ke pengunjung sebagai data. |
| D5 | Posisi ruang = perkiraan proporsional dari raster terhadap kotak 30 × 40 m; ukuran ruang tidak ditampilkan. | Raster tidak berskala seragam (skala horizontal ≠ vertikal). |
| D6 | Label “Ruang Studi” mengikuti gambar & blok spesifikasi (docs/06 menulis “Ruang Studio”); ID tetap `GF-STUDIO`. | Mengikuti sumber primer. |
| D7 | Formulir minat: validasi klien + server (`/api/inquiry`), mode demo — tidak meneruskan/menyimpan data. | Belum ada endpoint & persetujuan pemilik (docs/12). |
| D8 | Semua gambar galeri adalah render orisinal dari model konseptual (`scripts/capture-renders.mjs`); tidak ada foto stok. | Menghindari risiko lisensi dan kesan foto aktual. |
| D9 | Font Cormorant Garamond (display) + Manrope (body), self-hosted via `next/font` (SIL OFL 1.1). | Lisensi terbuka, mendukung aksara Latin Indonesia. |
| D10 | Roda mouse hanya men-zoom kanvas/peta setelah diklik (atau dengan Ctrl). | Menghindari pembajakan scroll (docs/03 §10). |

## 7. Ketidaksesuaian blueprint yang ditemukan (pertanyaan untuk pemilik)

- Spesifikasi 4 + 1 kamar tidur, tetapi denah memperlihatkan 3 kamar tidur di lantai 2 + kamar tamu.
- Void lantai 2 tergambar di atas foyer/teras depan, bukan di atas Ruang Tamu (Double Height).
- Lantai 1 memiliki dua tangga mengapit foyer; lantai 2 menggambar satu tangga di samping Ruang Keluarga.
- Apakah ±650 m² mencakup garasi, teras, dan balkon?


## 8. Decision log — villa mirip blueprint (2026-12-15, branch `feat/villa-realism-motion`)

| # | Keputusan | Alasan |
|---|---|---|
| D11 | Cangkang villa dibangun sebagai GLB buatan sendiri di Blender 5.2 headless (`scripts/blender/build_villa.py`, skrip di-commit), dikompresi meshopt. Geometri prosedural tetap untuk preset Ringan, saat memuat, dan sebagai fallback. Aset CC0 (Poly Haven, ambientCG) diizinkan. Menggantikan D3. | Disetujui pemilik. Fasad harus mengikuti tampak blueprint; skrip membuat model dapat direproduksi. |
| D12 | Garasi 4 mobil mengikuti denah (depan-kanan) sebagai blok satu lantai yang menjorok ±4 m, 4 pintu panel kayu ±2.2 m. | Disetujui pemilik. Sayap kanan elevasi (±6.9 m) terlalu sempit untuk 4 pintu. |
| D13 | Skala elevasi dinormalkan ke dinding fasad 28 m (bukan catatan ±12.50 m yang memberi ±31.5 m). Ketinggian dari elevasi: plinth 0.61, lantai 2 di 4.91, teritis 8.52, bubungan 11.66 / 12.04 / sayap depan 10.36. Teritis dibatasi 1.0 m (sisi kanan 0.5 m) agar muat kavling 30 m. Menggantikan D4. | Disetujui pemilik ("proporsi elevasi, muat kavling"). Detail di docs/elevation-spec.md. |
| D14 | Portico double-height memakai lebar teras depan denah (pier di x 12.4 dan 19.2, ±7.7 m), bukan ±11.5 m elevasi. | Akibat D12: garasi denah dimulai di x 19.2 sehingga pier kanan elevasi akan berada di dalam garasi. |
| D15 | Atap tengah/portico (tampak depan) dipertahankan walau tampak samping tidak memperlihatkannya; tampak depan diprioritaskan. | Tampak depan dan samping blueprint saling bertentangan untuk atap ini. |
| D16 | Ruang tetap dipilih lewat lantai prosedural ber-ID ruang (`RoomTiles`); GLB hanya berisi cangkang dengan kontrak nama `<GRUP>__<bagian>__<material>`. | Menjaga sinkronisasi denah 2D ↔ 3D ↔ direktori tanpa risiko; diuji di `src/__tests__/villa-glb.test.ts`. |

## 9. Keputusan Fase 3 (realisme render)

- **D17 Tekstur sebagai detail relatif.** Tekstur PBR CC0 tidak menggantikan warna material; shader membagi sampel dengan rata-rata tekstur (mip terkecil), sehingga palet yang disetujui (plester putih hangat, atap gelap, batu abu, kayu jati) tetap, dan tekstur hanya menambah variasi, normal, dan roughness. Proyeksi dunia per bidang dominan (geometri box tidak punya UV ulang); atap memakai proyeksi sejajar teritis.
- **D18 HDRI dengan belahan bawah tanah.** HDRI "pure sky" biru di bawah cakrawala; belahan bawah diganti warna tanah preset (dikali 3.2 sebagai tanah tersinari matahari) agar plafon teritis tidak biru. Senja tetap memakai langit prosedural karena HDRI siang tidak cocok.
- **D19 AO bake Blender.** Atlas AO 2048 px (Cycles CPU, ±3 menit) di UV0 GLB, dipakai sebagai `aoMap` cangkang GLB di preset Tinggi/Seimbang. N8AO (preset Tinggi) menambah oklusi layar untuk furnitur dan vegetasi.
- **D20 Tanpa AccumulativeShadows.** Rencana awal memakai `AccumulativeShadows` di preset Tinggi, tetapi bayangan terakumulasi bersifat statis sementara lantai bisa diurai/dipotong dan preset cahaya berganti; dibatalkan. Bayangan peta + tekstur kontak tapak tetap dipakai.
- **D21 Furnitur belum diganti.** Furnitur tetap balok proporsional; penggantian bentuk ditunda (dampak visual kecil dibanding tajuk pohon/palem yang dibuat ulang).

## 10. Keputusan revisi Fase 4 (2026-12-15)

- **D22 GSAP + Lenis** (disetujui pemilik, menggantikan "Motion saja"): Lenis smooth scroll digerakkan ticker GSAP; SplitText untuk judul per baris, ScrollTrigger untuk singkapan gambar & garis rute; pembuka merek sekali per sesi (≤1,4 dtk, bisa dilewati). Motion tetap untuk hero bergulir, parallax, transisi komponen. Semua mati pada reduced motion. Kanvas 3D yang sedang memakai roda mouse dikecualikan dari Lenis (`data-lenis-prevent`).
- **D23 Vegetasi realistis**: pohon dari pindaian CC0 (1–1,6 juta segitiga) diubah menjadi batang/ranting asli yang disederhanakan + kartu rombolan daun (tekstur dirender dari daun asli). LOD0 ≤ 40 m, LOD1 ≤ 95 m, di luar itu impostor 3 bidang; kawasan memakai impostor. Palem dimodelkan prosedural (tidak ada palem CC0 di Poly Haven).
- **D24 Furnitur**: penempatan dibaca dari persegi ruang (`furniture-layout.ts`), ilustratif — bukan rencana interior.
- **D25 Bangunan kawasan**: 9 tipe ilustratif (villa kawasan, townhouse 3 unit, mid-rise 10 lantai, retail, clubhouse, sekolah, klinik, hunian staf, tempat ibadah berkubah) dalam bahasa arsitektur Private Villa; ukuran mengikuti `BUILDING_RULES`. Tidak ada blueprint untuk tipe ini — tetap berstatus ilustratif. Preset Ringan memakai massing balok.
