# SERENITY HILLS — Immersive Premium Estate Website

**Dokumentasi produk dan engineering untuk implementasi menggunakan Claude Code.**

> Nama proyek: Serenity Hills Premium Estate  
> Tipe produk: immersive real-estate / digital-estate experience  
> Bahasa utama antarmuka: Bahasa Indonesia  
> Bahasa dokumentasi: Bahasa Indonesia dengan istilah teknis Inggris bila lebih presisi  
> Status: konsep produk dan spesifikasi awal; bukan dokumen konstruksi atau legalitas proyek.

## Menjalankan website (implementasi)

Website sudah diimplementasikan di folder ini (Next.js 16 + React 19 + TypeScript + Three.js/React Three Fiber). Status lengkap ada di [`IMPLEMENTATION-STATUS.md`](IMPLEMENTATION-STATUS.md).

```bash
npm install            # Node.js 20+ (diuji dengan Node 24)
npm run dev            # http://localhost:3000
npm run lint
npm run typecheck
npm run test           # Vitest: unit + komponen
npm run build && npx playwright test   # E2E terhadap build produksi (port 3100)
npm run start          # server produksi
```

Aset render galeri dibuat ulang dari model konseptual dengan `node scripts/capture-renders.mjs` (dev server harus berjalan).

## Apa isi paket ini?

Paket ini memberikan konteks lengkap kepada Claude Code agar dapat meneliti, merancang, membangun, dan memverifikasi website perumahan premium dengan kawasan 3D interaktif, denah rumah, model bangunan, tur kamera, fasilitas, dan halaman informasi.

Website yang dituju bukan katalog properti biasa. Pengalaman utamanya adalah **menjelajahi Serenity Hills seolah-olah sedang berada di dalam kawasan**: melihat masterplan dari atas, masuk ke klaster, membuka unit rumah, mengganti lantai, memilih ruangan, membaca spesifikasi, lalu kembali ke kawasan.

## Mulai di sini

1. Ekstrak folder ini.
2. Letakkan folder `Serenity-Hills-Claude-Code-Package` di dalam root repository website yang akan dikerjakan, atau buka folder ini sebagai workspace baru.
3. Salin `CLAUDE.md` ke root repository yang benar-benar akan dikerjakan Claude Code. Jika folder ini menjadi root project, file tersebut sudah berada di tempat yang tepat.
4. Buka terminal di root repository dan jalankan Claude Code.
5. Kirim isi `prompts/00-kickoff-prompt.md` sebagai prompt pertama. Mulai dengan mode Plan terlebih dahulu.
6. Minta Claude membaca `PRD.md`, seluruh `docs/`, dan `reference-assets/notes/BLUEPRINT-REFERENCE.md` sebelum menulis kode.

## Peran `CLAUDE.md` dan peta dokumen

`CLAUDE.md` adalah **master project directive**. Dokumen ini menjelaskan identitas dan tujuan produk, pengalaman yang harus dibangun, seluruh modul website, konteks dan batas akurasi blueprint, hierarki sumber kebenaran, ringkasan fungsi seluruh PRD, aturan visual/3D/animasi, stack teknis, alur kerja bertahap, checkpoint persetujuan, dan Definition of Done. Claude Code harus membaca file tersebut pada setiap sesi dan membaca dokumen domain terkait sebelum mengimplementasikan fitur.

`docs/00-documentation-map-and-prd-governance.md` adalah indeks khusus yang menjelaskan fungsi masing-masing PRD, kapan masing-masing wajib dibaca, dan cara menjaga dokumentasi tetap konsisten.

## Peta dokumen

| File | Tujuan |
|---|---|
| `CLAUDE.md` | Instruksi permanen proyek yang otomatis dibaca Claude Code |
| `PRD.md` | Product Requirements Document utama dan definisi keberhasilan |
| `START-HERE.md` | Urutan kerja praktis untuk pengguna |
| `docs/00-documentation-map-and-prd-governance.md` | Indeks seluruh PRD, pemetaan kebutuhan, dan tata kelola dokumentasi |
| `docs/01-project-brief.md` | Visi, konteks, target pengguna, dan batasan proyek |
| `docs/02-information-architecture.md` | Sitemap, navigasi, dan user journey |
| `docs/03-functional-requirements.md` | Rincian fitur dan perilaku interaksi |
| `docs/04-visual-design-system.md` | Art direction, warna, tipografi, grid, komponen |
| `docs/05-3d-world-and-masterplan.md` | Spesifikasi kawasan, scene 3D, kontrol kamera, LOD |
| `docs/06-villa-blueprint-spec.md` | Interpretasi blueprint villa referensi |
| `docs/07-motion-and-living-world.md` | Sistem animasi UI dan dunia 3D |
| `docs/08-technical-architecture.md` | Arsitektur aplikasi dan rekomendasi teknologi |
| `docs/09-data-model-and-content.md` | Entitas, contoh data, status informasi |
| `docs/10-asset-research-and-licensing.md` | Riset model 3D, gambar, tekstur, dan hak penggunaan |
| `docs/11-performance-accessibility-seo.md` | Anggaran performa, aksesibilitas, SEO |
| `docs/12-security-and-privacy.md` | Keamanan form, data, dan batas integrasi |
| `docs/13-testing-and-acceptance.md` | QA, test plan, dan acceptance criteria |
| `docs/14-implementation-roadmap.md` | Tahapan implementasi, urutan dependensi, milestone |
| `docs/15-deployment-and-operations.md` | Build, hosting, environment, monitoring |
| `docs/16-assumptions-risks-decisions.md` | Asumsi, risiko, keputusan, dan pertanyaan terbuka |
| `research/REFERENCE-SOURCES.md` | Sumber resmi teknologi dan panduan riset |
| `prompts/` | Prompt eksekusi bertahap untuk Claude Code |
| `reference-assets/` | Blueprint asli yang tersedia dan catatan pembacaannya |
| `project-data/` | Data konsep awal dan manifest referensi |

## Ringkasan konsep yang digunakan

- Konsep kawasan: **Serenity Hills Premium Estate**, hunian premium terpadu dan hijau.
- Angka studi konseptual kawasan yang tersedia: sekitar **120 hektare**, sekitar **2.300 unit** (kurang lebih 500 villa, 1.200 townhouse, dan 600 unit apartemen menengah). Angka ini adalah asumsi dari ringkasan konsep, bukan data ukur, izin, atau penawaran properti yang sudah disahkan.
- Villa referensi: lahan **30 m × 40 m = 1.200 m²**, bangunan sekitar **650 m²**, dua lantai, 4+1 kamar tidur, 5+1 kamar mandi menurut blok spesifikasi blueprint.
- Fasilitas yang digambarkan/direncanakan: kolam renang, garasi empat mobil, taman, teras, clubhouse, fasilitas olahraga, area hijau, serta fasilitas kawasan lain yang perlu tetap dilabeli sebagai konsep sampai ada konfirmasi.

## Aturan kebenaran yang paling penting

1. Blueprint villa adalah referensi visual-konseptual. Jangan mengklaim ukuran tiap ruangan, struktur, ketebalan dinding, elevasi, koordinat, atau detail konstruksi yang tidak tertulis di blueprint.
2. Angka 120 ha dan 2.300 unit adalah angka studi konsep, bukan survei atau legal disclosure.
3. Jangan membuat alamat, koordinat, harga, nomor telepon, testimoni, status pembangunan, fasilitas aktif, atau nama perusahaan seolah-olah nyata.
4. Tandai konten belum dikonfirmasi sebagai `Konsep`, `Ilustrasi`, `Rencana`, atau `Placeholder`.
5. Jangan berpura-pura model 3D yang dibuat dari gambar raster adalah BIM atau model teknis terukur.
6. Jika aset 3D tidak ditemukan dengan lisensi yang jelas, buat model proxy orisinal yang layak secara visual dan tandai sebagai visualisasi konsep.

## Catatan model Claude

Dokumen ini tidak mengunci model ID tertentu. Pilih model Opus paling kuat yang benar-benar tersedia di antarmuka akun Claude Pro dan cocok dengan sesi Claude Code. Jangan memasukkan model ID yang belum diverifikasi ke konfigurasi. Gunakan Claude Code dengan akses repository yang benar, tinjau izin command, dan minta persetujuan sebelum tindakan berisiko atau deployment.
