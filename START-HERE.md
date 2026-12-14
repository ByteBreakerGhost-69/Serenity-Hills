# START HERE — Cara Memulai Proyek

## 1. Persiapan workspace

1. Ekstrak `Serenity-Hills-Claude-Code-Package.zip`.
2. Jika repository website sudah ada, salin dokumen dan aset proyek ke root repository tersebut. Jangan menimpa source code, konfigurasi, atau dokumen pengguna yang sudah ada.
3. Pastikan `CLAUDE.md` berada tepat di root repository yang akan dikerjakan Claude Code. **File ini adalah master project directive** yang menjelaskan Serenity Hills, seluruh kebutuhan utama, seluruh dokumen PRD, aturan kerja, dan standar penerimaan.
4. Pastikan folder `docs/`, `prompts/`, `project-data/`, `reference-assets/`, dan `research/` ikut tersedia di repository.
5. Baca `docs/00-documentation-map-and-prd-governance.md` untuk memahami peran masing-masing dokumen dan kapan Claude wajib membacanya.
6. Pastikan Node.js, package manager, Git, browser, dan Claude Code siap digunakan. Periksa versi aktual pada saat implementasi.

## 2. Mulai dengan Claude Code

Buka terminal di root repository. Jalankan Claude Code sesuai instalasi lokal, lalu pilih model Opus yang benar-benar tersedia pada akun Claude Anda. Untuk proyek besar, mulai dalam Plan Mode.

Prompt pertama yang disarankan adalah isi `prompts/00-kickoff-prompt.md`. Minta Claude membaca:
- `CLAUDE.md`;
- `PRD.md`;
- `README.md` dan dokumen ini;
- `docs/00-documentation-map-and-prd-governance.md`;
- seluruh `docs/01` sampai `docs/16`;
- seluruh file yang relevan di `project-data/`, `prompts/`, `research/`, dan `reference-assets/`;
- gambar blueprint asli.

Claude harus melakukan discovery dan membuat rencana terlebih dahulu. Jangan mulai implementasi besar sebelum rencana dan arah visual ditinjau.

## 3. Urutan prompt yang disarankan

1. `prompts/00-kickoff-prompt.md` — baca semua konteks, audit repository, dan susun rencana. Belum coding.
2. `prompts/01-research-and-architecture.md` — riset sumber resmi, aset, teknologi, dan keputusan arsitektur.
3. `prompts/02-build-foundation-and-pages.md` — bangun fondasi, sistem desain, data, navigasi, dan halaman non-3D.
4. `prompts/03-build-3d-experience.md` — bangun masterplan, villa, viewer denah, dan interaksi 3D.
5. `prompts/04-polish-qa-and-handover.md` — optimasi, pemeriksaan visual, testing, dan laporan akhir.

Jangan mengirim semua tahap sebagai satu pekerjaan raksasa tanpa checkpoint. Setelah satu milestone stabil, tinjau screenshot, interaksi, hasil test, dan diff sebelum lanjut.

## 4. Mode kerja

- **Plan:** inspeksi repository, riset, keputusan teknis, risiko, dependency, dan urutan pekerjaan. Jangan mengedit kode saat discovery awal kecuali pemilik menyetujui.
- **Visual review:** tinjau arah desain, homepage, masterplan, dan villa sebelum membangun semua halaman.
- **Implement:** bangun per milestone sesuai PRD dan roadmap.
- **Verify:** jalankan lint, typecheck, tests, production build bila sesuai, serta pemeriksaan browser desktop/mobile.
- **Handover:** laporkan fitur yang benar-benar berfungsi, yang belum selesai, batasan aset/data, perintah run/build, hasil tes, dan file yang diubah.

## 5. Jika penggunaan Claude Pro terbatas

Prioritaskan milestone: fondasi dan sistem desain → halaman dan data → masterplan 2D → satu villa 3D yang berfungsi → denah lantai → motion dan lingkungan → optimasi dan QA. Jangan membangun seluruh kawasan 3D ber-detail tinggi sebelum vertical slice dan performa terbukti.

## 6. Hasil inti yang harus terlihat

- Homepage premium dengan hero visual kuat.
- Masterplan interaktif yang dapat dinavigasi, memilih zona/klaster, dan membuka informasi.
- Katalog kategori hunian dan halaman detail.
- Satu villa referensi dengan model 3D, kontrol kamera, switch lantai, dan interaksi ruangan sejauh pemetaan tersedia.
- Denah dua lantai yang dapat diperbesar/digeser dan memiliki legenda.
- Halaman fasilitas, galeri, story, FAQ, dan formulir minat dengan status pengiriman yang jujur.
- UI responsif, aksesibilitas dasar, reduced-motion, fallback non-WebGL, serta dokumentasi implementasi.

**Penting:** paket ini adalah spesifikasi kerja. Ia belum berisi website jadi atau model 3D final. Claude Code tetap harus melakukan riset, implementasi, pemodelan/akuisisi aset, verifikasi, dan perbaikan.
