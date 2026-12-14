# CLAUDE.md — MASTER PROJECT DIRECTIVE
# SERENITY HILLS — IMMERSIVE PREMIUM ESTATE

> **Dokumen induk dan sumber instruksi utama untuk Claude Code.**
> Baca dokumen ini sebelum melakukan pekerjaan apa pun di repository.
> Versi paket: 1.1.0 | Status: spesifikasi produk dan engineering | Bahasa produk: Bahasa Indonesia

---

## 0. IDENTITAS DAN TUJUAN DOKUMEN INI

File ini bukan sekadar catatan coding. File ini adalah **master brief, project constitution, dan operating manual** untuk membangun website Serenity Hills. Dokumen ini menjelaskan apa produknya, siapa penggunanya, pengalaman yang harus diwujudkan, bagaimana seluruh PRD saling berhubungan, batas data yang boleh dipercaya, standar teknis, cara bekerja, dan syarat bahwa sebuah fitur boleh dinyatakan selesai.

Claude Code wajib menggunakan dokumen ini bersama `PRD.md` dan spesifikasi di `docs/`. Jangan hanya membaca prompt terakhir lalu mulai membuat kode. Jangan menganggap nama file dokumentasi sebagai pengganti membaca isinya.

**Misi utama:** menghasilkan website perumahan premium yang benar-benar berjalan, kaya detail visual, interaktif, responsif, dapat dieksplorasi, serta memiliki pengalaman 2D dan 3D yang terintegrasi. Hasilnya tidak boleh berhenti sebagai mockup statis, landing page generik, screenshot, atau prototype dengan tombol palsu.

---

## 1. RINGKASAN PROYEK — APA YANG SEDANG DIBANGUN

### 1.1 Nama dan jenis produk

- **Nama proyek:** Serenity Hills Premium Estate.
- **Nama pengalaman digital:** Serenity Hills — Immersive Estate Experience.
- **Jenis produk:** website pemasaran dan eksplorasi properti premium dengan pengalaman spasial 2D/3D.
- **Pengguna utama:** calon pembeli rumah, keluarga, calon penghuni, investor, konsultan penjualan, dan pengunjung umum.
- **Bahasa utama antarmuka:** Bahasa Indonesia. Istilah editorial Inggris seperti *Explore the Estate*, *Residences*, atau *Private Villa* boleh digunakan secara selektif bila sesuai identitas brand.
- **Status informasi proyek:** konsep awal. Jangan mengesankan proyek ini sudah dibangun, tersedia untuk dijual, memiliki izin, atau beroperasi kecuali pemilik memberikan bukti dan persetujuan.

### 1.2 Gambaran pengalaman yang diinginkan

Website harus membuat pengunjung merasa sedang memasuki dan menjelajahi sebuah kawasan hunian, bukan sekadar membaca brosur. Alur pengalaman ideal:

1. Pengunjung tiba di homepage sinematik dengan identitas visual premium.
2. Pengunjung memahami karakter dan suasana Serenity Hills.
3. Pengunjung membuka masterplan dan memahami hubungan antar-zona.
4. Pengunjung memilih klaster atau kategori hunian.
5. Pengunjung membuka halaman unit/villa pilihan.
6. Pengunjung memutar dan mengamati model 3D rumah.
7. Pengunjung berpindah lantai, membuka tampilan potongan/cutaway bila tersedia, dan memilih ruangan.
8. Pengunjung membaca denah 2D yang terhubung dengan model dan informasi ruang.
9. Pengunjung menjelajahi fasilitas, lanskap, galeri, informasi kawasan, FAQ, dan formulir minat.

**Prinsip produk:** sense of place before sales pressure; spatial clarity before decoration; detail before gimmick; visual excellence without sacrificing speed, accessibility, and factual honesty.

### 1.3 Apa yang bukan produk ini

Website ini bukan:
- sistem CAD/BIM atau alat untuk menghasilkan gambar konstruksi;
- peta kadastral atau dokumen ukur tanah;
- sumber legalitas, perizinan, atau jaminan spesifikasi bangunan;
- platform transaksi, pembayaran, CRM, atau booking sungguhan pada versi awal;
- simulasi digital yang menyatakan seluruh kawasan sudah dibangun;
- kumpulan gambar statis yang diberi label seolah-olah 3D interaktif.

---

## 2. TARGET HASIL AKHIR — APA YANG HARUS ADA DI WEBSITE

### 2.1 Halaman dan modul utama

Minimal, arah produk mencakup modul berikut. Lihat `docs/02-information-architecture.md` untuk sitemap dan `docs/03-functional-requirements.md` untuk perilaku rinci.

| Modul | Hasil yang diharapkan | Prioritas |
|---|---|---|
| Homepage | Hero sinematik, brand story, highlight kawasan, CTA, preview residences dan fasilitas | P0 |
| Estate overview | Pengenalan kawasan dan pengalaman visual secara menyeluruh | P0 |
| Interactive masterplan | Denah kawasan 2D yang dapat zoom/pan, memilih zona/klaster, dan membuka informasi | P0 |
| Residence listing | Katalog tipe hunian dengan filter dan detail | P0 |
| Villa detail | Galeri, ringkasan spesifikasi, denah, visual 3D, fasilitas unit | P0 |
| Interactive villa 3D | Orbit/rotate, zoom, preset kamera, switch lantai, pilihan ruangan jika model mendukung | P0 untuk satu villa utama |
| Floor plan viewer | Denah lantai 1 dan 2, zoom/pan, legenda dan pilihan ruang | P0 |
| Interior / room exploration | Visual interior dan penjelasan ruang; hubungkan hotspot ke data ruang bila memungkinkan | P1 |
| Amenities | Clubhouse, taman, fasilitas olahraga, retail, area komunal; semua berstatus konsep sampai terverifikasi | P1 |
| Gallery | Galeri foto/render, kategori, lightbox, sumber aset | P1 |
| About / story | Narasi brand dan visi kawasan | P1 |
| FAQ | Pertanyaan umum dengan accordion yang berfungsi | P1 |
| Contact / inquiry | Formulir minat dengan validasi dan status; pengiriman backend hanya setelah disetujui dan dikonfigurasi | P1 |

P0 adalah inti produk yang harus stabil lebih dulu. P1 mengikuti setelah vertical slice utama terbukti. Fitur P2/peningkatan harus dijelaskan di roadmap; jangan mengorbankan stabilitas P0 demi menambah efek.

### 2.2 Fitur yang tidak otomatis termasuk

Jangan mengasumsikan fitur berikut sudah diminta atau boleh dibuat dengan data fiktif: admin dashboard, login, portal penghuni, pembayaran, booking real-time, CRM, manajemen stok unit, harga aktual, live chat berbayar, integrasi WhatsApp/API, atau backend lead management. Ajukan sebagai keputusan terpisah dan minta persetujuan sebelum membangun layanan eksternal atau menggunakan kredensial.

### 2.3 Definisi website yang “benar-benar jadi”

Hasil dianggap implementasi nyata jika:
- aplikasi dapat dijalankan dari instruksi yang jelas;
- halaman penting dapat dibuka dan dinavigasi;
- state UI bekerja dan data yang tampil bersumber dari model data yang jelas;
- kontrol yang tampak aktif benar-benar bekerja;
- denah dapat dibaca dan digunakan;
- setidaknya satu pengalaman villa 3D utama dimuat, memiliki kontrol yang berfungsi, dan memiliki fallback 2D;
- tampilan desktop serta mobile telah diperiksa;
- tidak ada error kritis yang diketahui dan disembunyikan;
- hasil lint, typecheck, test, build, dan pemeriksaan browser dilaporkan secara jujur.

Jangan menyebut proyek “selesai 100%” bila terdapat fitur inti yang masih berupa placeholder, gambar statis, kontrol nonaktif, atau model yang belum diverifikasi.

---

## 3. KONTEKS REFERENSI DAN KEBENARAN DATA

### 3.1 Blueprint villa yang diberikan pemilik

File referensi asli tersedia di:

`reference-assets/blueprints/Serenity Hills Luxury Villa Blueprint.png`

Catatan pembacaan tersedia di:

`reference-assets/notes/BLUEPRINT-REFERENCE.md`

Blueprint merupakan gambar raster konsep, bukan file CAD/DWG/BIM. Gunakan sebagai acuan visual dan tata letak yang terlihat; jangan memperlakukannya sebagai geometri teknik yang memiliki seluruh ukuran presisi.

Fakta/label yang terbaca pada referensi:
- lahan ditandai 30 m × 40 m = 1.200 m²;
- luas bangunan dinyatakan sekitar 650 m²;
- dua lantai;
- 4+1 kamar tidur dan 5+1 kamar mandi sebagaimana dicantumkan pada spesifikasi gambar;
- garasi empat mobil dan kolam renang terlihat pada rancangan;
- terdapat denah lantai 1 dan lantai 2 serta tampak/elevasi bangunan;
- ruang yang ditunjukkan mencakup area living/dining/family, dapur bersih dan dapur kotor, kamar tamu, studio, laundry, storage, foyer, ruang salat, primary suite, walk-in closet, kamar tidur lain, void, balkon/teras, dan area luar.

**Batas akurasi:** ukuran masing-masing ruang, tinggi plafon, tebal dinding, struktur, elevasi, spesifikasi material konstruksi, posisi koordinat, dan detail MEP tidak boleh ditebak. Bila model 3D perlu dimensi untuk pemodelan, buat daftar asumsi dan minta konfirmasi atau tandai sebagai dimensi konseptual.

### 3.2 Konsep skala kawasan

Dokumen studi konsep menyebut skenario indikatif sekitar 120 hektare dan sekitar 2.300 unit dengan campuran villa, townhouse, dan apartemen. Angka tersebut bukan hasil survei lahan, masterplan legal, atau data final. Semua penggunaan publik wajib diberi label **konsep / ilustrasi / asumsi** sampai dikonfirmasi pemilik dan tim profesional terkait.

Jangan mengarang:
- alamat dan koordinat geografis;
- luas tanah kawasan yang sudah terukur;
- jumlah kavling atau unit final;
- harga dan ketersediaan unit;
- nama badan usaha/developer;
- legalitas, izin, sertifikat, atau status pembangunan;
- nomor telepon, email, akun sosial, dan kontak resmi;
- testimoni atau penghuni nyata;
- fasilitas yang sudah dibangun/beroperasi;
- kondisi akses jalan atau jarak tempuh.

### 3.3 Status kebenaran data wajib

Gunakan status yang eksplisit di data dan presentasi:
- `confirmed`: disediakan atau disetujui pemilik dengan dasar yang memadai;
- `concept`: gagasan desain yang belum menjadi kondisi final;
- `illustrative`: visualisasi untuk menyampaikan ide, bukan dokumentasi kondisi nyata;
- `placeholder`: nilai sementara yang harus diganti.

Jangan mengubah `concept` atau `illustrative` menjadi `confirmed` hanya karena sudah dirender dalam 3D. Data status konsep harus tetap terlihat atau dijelaskan pada tempat yang sesuai.

---

## 4. HIRARKI DOKUMEN — SUMBER KEBENARAN PROYEK

Semua dokumen dalam paket saling melengkapi. Ikuti urutan otoritas ini ketika ada perbedaan:

1. **Instruksi eksplisit terbaru dari pemilik proyek** untuk keputusan yang belum final, selama tidak bertentangan dengan fakta keselamatan, hukum, atau batasan teknis.
2. **`CLAUDE.md`** untuk aturan kerja permanen, prinsip produk, batasan, dan tata cara implementasi.
3. **`PRD.md`** untuk kebutuhan produk, fitur, pengguna, user journey, dan acceptance utama.
4. **Dokumen spesifikasi `docs/`** untuk rincian domain masing-masing. Dokumen spesifikasi menjelaskan bagaimana kebutuhan PRD diterjemahkan ke desain/engineering.
5. **`project-data/`** untuk contoh struktur data konseptual; data ini bukan fakta final kecuali statusnya menyatakan demikian.
6. **`prompts/`** untuk urutan pekerjaan. Prompt tidak dapat membatalkan aturan di CLAUDE.md atau kebutuhan PRD.
7. **`research/REFERENCE-SOURCES.md`** untuk titik awal riset teknologi. Selalu periksa ulang dokumentasi resmi dan versi yang berlaku saat implementasi.

Jika dua dokumen bertentangan:
- jangan memilih diam-diam;
- identifikasi bagian yang bertentangan;
- jelaskan konsekuensi tiap pilihan;
- catat keputusan dan alasan di `docs/16-assumptions-risks-decisions.md` atau `DECISIONS.md`;
- minta persetujuan pemilik untuk perubahan ruang lingkup, fakta produk, atau keputusan visual besar.

### 4.1 Peta lengkap PRD dan spesifikasi

Baca `PRD.md` sebagai dokumen kebutuhan produk utama. Dokumen berikut mengurai kebutuhan tersebut.

| File | Isi dan kewajiban Claude |
|---|---|
| `docs/01-project-brief.md` | Visi, konteks, masalah, target audiens, tujuan, positioning, dan batasan. Gunakan untuk menjaga arah produk. |
| `docs/02-information-architecture.md` | Sitemap, struktur navigasi, hierarki halaman, dan alur pengunjung. Jangan membuat halaman secara acak tanpa konsistensi IA. |
| `docs/03-functional-requirements.md` | Perilaku fitur, state, interaksi, empty/loading/error states, dan fungsi kontrol. Jadikan dasar implementasi fitur. |
| `docs/04-visual-design-system.md` | Arah visual, warna, tipografi, layout, komponen, imagery, dan konsistensi UI. Jadikan sumber desain antarmuka. |
| `docs/05-3d-world-and-masterplan.md` | Struktur dunia 3D, masterplan, scene, koordinat konseptual, kamera, objek, LOD, kontrol, dan fallback. Wajib dibaca sebelum membangun estate scene. |
| `docs/06-villa-blueprint-spec.md` | Pembacaan blueprint, hal yang terlihat, batas ketelitian, dan aturan rekonstruksi villa. Wajib dibaca sebelum memodelkan rumah. |
| `docs/07-motion-and-living-world.md` | Sistem motion UI, scroll, transisi, animasi lingkungan, waktu/pencahayaan, dan batas motion. Wajib dibaca sebelum menambah animasi. |
| `docs/08-technical-architecture.md` | Framework, struktur aplikasi, rendering, data flow, batas client/server, integrasi 3D, dan pilihan teknis. Validasi versi ke sumber resmi. |
| `docs/09-data-model-and-content.md` | Entitas, skema konten, status kebenaran, hubungan masterplan-unit-ruang, dan contoh data. Gunakan sebagai dasar tipe data. |
| `docs/10-asset-research-and-licensing.md` | Riset gambar, model 3D, tekstur, font, sumber, lisensi, atribusi, dan manifest aset. Jangan gunakan aset tanpa hak pakai yang jelas. |
| `docs/11-performance-accessibility-seo.md` | Budget performa, lazy loading, optimasi 3D, responsive, reduced motion, keyboard, semantik, dan SEO. Berlaku pada semua halaman. |
| `docs/12-security-and-privacy.md` | Validasi form, data pribadi, secret management, API, CSP, dan batas integrasi. Wajib diperiksa sebelum menerima/mengirim data. |
| `docs/13-testing-and-acceptance.md` | Strategi unit/integration/e2e, visual review, browser check, dan kriteria penerimaan. Gunakan untuk menyatakan fitur selesai. |
| `docs/14-implementation-roadmap.md` | Urutan milestone, dependensi, prioritas P0/P1/P2, dan rencana pengiriman. Ikuti urutan bertahap, bukan big-bang build. |
| `docs/15-deployment-and-operations.md` | Environment, konfigurasi, hosting, build, deployment, logging, dan pemeliharaan. Jangan deploy tanpa persetujuan pemilik. |
| `docs/16-assumptions-risks-decisions.md` | Asumsi, risiko, pertanyaan terbuka, dan catatan keputusan. Perbarui ketika menemukan ketidakpastian atau keputusan baru. |

File pendukung:
- `START-HERE.md`: panduan pemilik untuk memulai.
- `README.md`: overview paket dan petunjuk penggunaan.
- `project-data/estate-concept.json`: data awal kawasan berstatus konseptual.
- `project-data/villa-reference.json`: data ringkas villa referensi.
- `project-data/asset-manifest.template.json`: template pencatatan aset dan lisensi.
- `prompts/00-kickoff-prompt.md`: discovery awal dan perencanaan.
- `prompts/01-research-and-architecture.md`: riset dan keputusan arsitektur.
- `prompts/02-build-foundation-and-pages.md`: fondasi teknis dan halaman inti.
- `prompts/03-build-3d-experience.md`: implementasi pengalaman 3D.
- `prompts/04-polish-qa-and-handover.md`: polish, pengujian, dan serah terima.
- `research/REFERENCE-SOURCES.md`: daftar sumber resmi untuk diverifikasi.
- `reference-assets/`: file referensi milik/pemberian pemilik proyek.

---

## 5. ARAH VISUAL DAN PENGALAMAN

### 5.1 Art direction

Arah visual: **contemporary tropical luxury, architectural editorial, quiet confidence**. Tampilkan kemewahan melalui skala ruang, komposisi, material, lanskap, pencahayaan, tipografi, fotografi, dan detail—bukan ornamen emas berlebihan.

Karakter yang dicari:
- tenang, eksklusif, lapang, alami, matang, dan berkelas;
- arsitektur tropis kontemporer yang masuk akal untuk iklim Indonesia;
- lanskap hijau dengan pepohonan matang, taman, air, dan ruang terbuka;
- material visual seperti batu alam, kayu, kaca, beton, metal, dan tekstur alami;
- editorial layout dengan whitespace, tipografi kuat, dan gambar berukuran besar;
- lighting dan color grading yang konsisten di semua halaman serta model 3D.

Palet awal untuk dievaluasi (bukan larangan eksplorasi):
- Midnight ink `#101B2B`;
- Deep forest `#29463D`;
- Warm ivory `#F2EFE7`;
- Limestone `#C9BDA9`;
- Muted bronze `#A68A62`;
- Slate `#66717C`.

Pilih font display dan font body yang saling melengkapi. Periksa lisensi, dukungan aksara Indonesia, performa, dan fallback. Hindari memilih font hanya karena populer.

### 5.2 Jangan lakukan

- Jangan membuat website seperti template real-estate generik.
- Hindari purple/blue gradient generik, glassmorphism berlebihan, gold everywhere, glow berlebihan, dan efek parallax tanpa alasan.
- Jangan penuhi setiap area dengan animasi; sediakan ruang tenang.
- Jangan menggunakan banyak gaya fotografi, material, atau perspektif yang saling bertentangan.
- Jangan memakai stock image yang tidak relevan atau memiliki watermark.
- Jangan menampilkan gambar hasil riset sebagai foto aktual Serenity Hills.
- Jangan membuat klaim “photorealistic” atau “exact” jika model/asset belum mencapai kualitas tersebut.

### 5.3 Visual sign-off

Sebelum mengunci sistem visual, buat moodboard/benchmark singkat dan rancangan komposisi homepage serta halaman masterplan/villa. Tunjukkan screenshot/prototype lokal jika tool tersedia. Minta persetujuan pemilik untuk arah yang berdampak besar. Setelah disetujui, dokumentasikan token dan pola agar seluruh halaman konsisten.

---

## 6. PERSYARATAN 2D, 3D, DAN ARSITEKTUR

### 6.1 Masterplan

Masterplan harus menyampaikan relasi spasial antar-zona. Minimal versi awal:
- 2D site plan interaktif yang dapat zoom, pan, select, dan membuka detail;
- layer zona/klaster, jalan, area hijau, fasilitas, dan unit yang datanya tersedia;
- legend, selected state, tooltip/panel detail, dan kontrol reset view;
- hubungan konsisten antara masterplan, halaman klaster, dan detail residence;
- status konsep/ilustrasi jelas.

Full 3D estate scene adalah peningkatan besar. Jangan menyamarkan ilustrasi top-down sebagai masterplan ukur atau data koordinat survei.

### 6.2 Villa 3D

Prioritas adalah **satu villa referensi yang dibuat dengan baik dan diverifikasi** sebelum memperbanyak tipe rumah. Model ideal mendukung:
- orbit/rotate, zoom, pan terbatas, preset view depan/samping/belakang/isometrik;
- fokus kamera pada bagian tertentu;
- switch lantai atau hide/show floor;
- cutaway/exploded view hanya jika model dan interaksinya stabil;
- hotspot ruang dengan label dan deskripsi;
- sinkronisasi pemilihan ruang dengan denah 2D sejauh pemetaan tersedia;
- material dan lighting yang konsisten;
- fallback gambar/render/denah jika WebGL tidak didukung.

Jangan menjadikan satu glTF eksternal sebagai black box tanpa memeriksa lisensi, skala, struktur node, tekstur, optimasi, dan kontrol. Buat aset proxy orisinal bila tidak ada model berlisensi yang cocok; beri label sebagai model konseptual.

### 6.3 Hubungan 3D dengan denah 2D

Jika pengguna memilih ruangan pada denah, sorot ruangan yang sama di model 3D bila pemetaan node/ID dapat diverifikasi. Jika belum, jangan mengklaim sinkronisasi; tampilkan interaksi yang memang bekerja dan catat kekurangannya. Gunakan ID ruang stabil, bukan hanya label teks yang mudah berubah.

### 6.4 Mobile dan fallback

Mobile adalah pengalaman yang dirancang, bukan sekadar desktop yang diperkecil. Sediakan kontrol sentuh, panel yang tidak menutupi scene, batas DPR, kualitas model yang sesuai, dan fallback 2D/DOM. Berikan pesan yang jelas jika WebGL tidak tersedia. Konten penting harus tetap dapat diakses tanpa canvas 3D.

---

## 7. ANIMASI DAN “LIVING WORLD”

Animasi harus memperkuat rasa tempat dan membantu orientasi pengguna.

Diarahkan untuk:
- entrance/loading brand yang singkat dan dapat dilewati bila perlu;
- scroll reveal yang tidak mengganggu pembacaan;
- transisi halaman dan state yang konsisten;
- hover/focus/pressed state pada semua kontrol;
- camera fly-to yang halus dan dapat dihentikan;
- gerak halus air, foliage, awan/lingkungan, atau elemen atmosferik bila mendukung scene;
- perubahan pencahayaan waktu secara terkontrol jika dibuat;
- loading progress yang mencerminkan pemuatan sesungguhnya, bukan timer palsu.

Aturan:
- patuhi `prefers-reduced-motion`;
- hindari loop berat yang tak terlihat atau tidak memberi nilai;
- beri pause/stop untuk gerakan otomatis yang panjang;
- jangan mengorbankan input lag dan framerate demi efek dekoratif;
- animasikan terutama transform/opacity pada UI;
- gunakan delta time, reuse resources, dan teknik instancing di 3D;
- uji di device kelas menengah, bukan hanya workstation developer.

Lihat `docs/07-motion-and-living-world.md` dan `docs/11-performance-accessibility-seo.md`.

---

## 8. ARAH TEKNOLOGI DAN ATURAN IMPLEMENTASI

### 8.1 Baseline yang disarankan

Untuk greenfield, baseline yang dapat dievaluasi:
- Next.js App Router;
- React + TypeScript;
- Tailwind CSS atau sistem styling konsisten yang sudah ada;
- Three.js melalui React Three Fiber untuk 3D React;
- Drei hanya jika benar-benar membantu;
- Motion for React untuk interaksi UI; GSAP hanya untuk timeline kompleks yang layak;
- library pendukung yang aktif dirawat untuk validasi form, testing, dan state bila dibutuhkan.

**Jangan mengunci versi package dari dokumen ini.** Periksa dokumentasi resmi saat implementasi. Gunakan versi stabil yang kompatibel. Jika repository sudah berisi aplikasi yang sehat, audit dahulu dan pertahankan stack yang berjalan jika tidak ada alasan kuat untuk migrasi.

### 8.2 Aturan arsitektur

- Pisahkan content/data dari komponen presentasi.
- Gunakan model dan tipe data yang jelas untuk estate, zone, cluster, residence, floor, room, amenity, gallery, dan inquiry.
- Gunakan ID stabil untuk entitas.
- Server Components menjadi default di Next.js; gunakan client component hanya untuk interaksi yang membutuhkannya.
- Isolasi WebGL di client-only/lazy-loaded boundary.
- Lazy-load scene dan aset berat; render konten informatif terlebih dahulu.
- Gunakan poster/fallback sebelum aset 3D selesai dimuat.
- Pertimbangkan LOD, texture compression, geometry reuse, instancing, dan pembatasan pixel ratio.
- Hindari re-render React pada setiap frame; gunakan render loop Three/R3F dengan tepat.
- Hindari memuat semua model 3D dan tekstur pada initial page load.
- Buat error boundary dan status loading/error yang informatif.
- Hindari global state jika local state/context cukup.
- Jangan menambahkan dependency tanpa alasan dan pemeriksaan lisensi/maintenance.

### 8.3 Repository dan kualitas kode

- Periksa `package.json`, lockfile, scripts, lint config, test config, dan struktur repo sebelum mengubah apa pun.
- Jangan mengganti package manager tanpa persetujuan dan alasan teknis.
- Ikuti conventions yang sudah ada.
- Terapkan TypeScript strictness yang wajar; hindari `any` tanpa alasan.
- Komponen reusable harus memiliki tanggung jawab jelas.
- Tangani loading, empty, error, success, disabled, dan selected states.
- Jangan membuat tombol/tautan yang hanya dekoratif namun tampak berfungsi.
- Jangan menutupi error dengan mock data tanpa label.
- Jangan membuat data duplikat yang bertentangan di banyak tempat.
- Gunakan `.env.example` untuk nama env var, jangan masukkan secret asli.
- Jangan pernah menaruh key, token, password, atau kredensial ke source control.

---

## 9. RISET ASET DAN SUMBER EKSTERNAL

Claude harus mencari atau membuat sendiri aset yang diperlukan sesuai instruksi PRD, termasuk referensi arsitektur, image, tekstur, vegetasi, model 3D, dan efek lingkungan. Namun:

1. Utamakan sumber resmi, library dengan lisensi jelas, aset milik pemilik, atau aset yang dibuat khusus.
2. Catat URL sumber, creator, lisensi, tanggal pengambilan, batas penggunaan, atribusi, dan file lokal di `project-data/asset-manifest`.
3. Jangan scrape situs yang melarang penggunaan, bypass paywall, menghapus watermark, atau mengklaim aset orang lain sebagai buatan sendiri.
4. Jangan memakai aset berlisensi non-komersial untuk website yang berpotensi digunakan secara komersial tanpa izin yang sesuai.
5. Jangan menganggap aset yang bisa diunduh otomatis bebas digunakan.
6. Jika hak pakai tidak jelas, jangan masukkan ke build publik; gunakan alternatif yang jelas atau aset placeholder.
7. Jangan mengubah referensi visual pihak lain menjadi replika yang melanggar hak cipta/trademark. Gunakan sebagai referensi arah, bukan untuk menyalin identitas unik.
8. Simpan file referensi asli milik pemilik tanpa mengubahnya.

---

## 10. PENGALAMAN PENGGUNA, RESPONSIVE, ACCESSIBILITY, DAN SEO

Semua halaman harus:
- mobile-first atau setidaknya responsive dengan layout yang dirancang untuk breakpoint utama;
- memiliki navigasi keyboard yang masuk akal;
- menyediakan focus state yang terlihat;
- menggunakan heading dan landmark semantik;
- memiliki label input, alt text gambar informatif, dan nama kontrol yang jelas;
- memiliki kontras teks yang memadai;
- mendukung `prefers-reduced-motion`;
- tidak bergantung sepenuhnya pada warna, hover, audio, atau 3D untuk menyampaikan informasi;
- menangani empty/loading/error state;
- memiliki title/meta/OG metadata yang sesuai dan URL deskriptif;
- tidak menampilkan konten demo seolah-olah fakta aktual.

Target Lighthouse adalah sasaran optimasi, bukan angka yang boleh dipalsukan. Laporkan skor aktual pada environment yang diuji dan sebutkan jika metrik berbeda antar device.

---

## 11. SECURITY, PRIVACY, DAN INTEGRASI

- Jangan mengumpulkan data pribadi yang tidak diperlukan.
- Form minat harus menjelaskan field yang diminta dan tujuan penggunaannya.
- Validasi input di client dan server ketika backend tersedia.
- Lindungi endpoint dari spam dan input berbahaya sesuai kebutuhan.
- Jangan log data sensitif ke console atau analytics.
- Jangan membuat pengiriman email/WhatsApp/CRM/pembayaran tanpa endpoint, credential, dan persetujuan pemilik.
- Jangan deploy, membeli layanan, mengubah DNS, membuat biaya berulang, atau menjalankan tindakan destruktif tanpa persetujuan eksplisit.
- Jika backend belum disediakan, nyatakan bahwa formulir masih demo atau belum mengirim data; jangan tampilkan klaim “pesan berhasil dikirim” palsu.

Baca `docs/12-security-and-privacy.md` sebelum membangun integrasi atau form sungguhan.

---

## 12. CARA KERJA WAJIB — TAHAPAN CLAUDE CODE

### Tahap A — Discovery (read-only terlebih dahulu)

Setiap sesi baru atau ketika konteks proyek belum jelas:
1. Pastikan direktori kerja adalah root repository yang benar.
2. Jalankan pemeriksaan status Git dan lihat file yang sudah ada.
3. Periksa framework, package manager, scripts, versi dependency, routing, dan test setup.
4. Baca `CLAUDE.md`, `PRD.md`, `START-HERE.md`, serta dokumen spesifikasi yang relevan.
5. Untuk kickoff awal, baca seluruh `docs/01` sampai `docs/16`, seluruh prompt, data JSON, catatan blueprint, dan periksa gambar blueprint asli.
6. Identifikasi fakta, asumsi, placeholder, risiko, dan keputusan yang belum dibuat.
7. Lakukan riset dokumentasi resmi untuk library/fitur yang akan dipakai; catat URL dan tanggal verifikasi.

### Tahap B — Plan (sebelum perubahan besar)

Buat rencana implementasi yang memuat:
- hasil/tujuan milestone;
- halaman, komponen, dan data yang terpengaruh;
- perubahan file/folder yang direncanakan;
- dependency baru beserta alasan;
- risiko dan ketidakpastian;
- pekerjaan 3D/aset yang dibutuhkan;
- strategi fallback dan performa;
- test yang akan dijalankan;
- bagaimana pemilik dapat memeriksa hasilnya.

Jangan mulai pekerjaan luas yang mengubah arah desain, scope, fakta proyek, atau arsitektur sebelum pemilik menyetujui rencana tersebut. Read-only inspection dan riset boleh dilakukan tanpa mengubah repository.

### Tahap C — Visual direction dan proof of concept

Sebelum membangun semua halaman:
1. Tentukan visual direction yang mengacu pada `docs/04-visual-design-system.md`.
2. Buat satu vertical slice end-to-end: Homepage → masterplan 2D → villa detail → villa 3D proxy → switch floor → room selection → denah 2D.
3. Tampilkan screenshot dan jelaskan bagian yang sudah berfungsi vs yang masih placeholder.
4. Validasi bahwa arah visual dan interaksi sesuai harapan pemilik.

### Tahap D — Implementasi bertahap

Urutan default:
1. Foundation: app structure, tokens, typography, navigation, responsive shell.
2. Content/data: typed models, content status, seed data, image/asset manifest.
3. Non-3D pages: homepage, residences, amenities, gallery, story, FAQ, contact shell.
4. 2D masterplan: zoom, pan, selection, detail panel, legend, responsive controls.
5. Villa viewer: load state, orbit, presets, floor visibility, room selection.
6. Floor plan: two levels, zoom/pan, legend, room IDs and mapping.
7. Motion/living world: add approved animations, tune performance, reduced motion.
8. SEO, accessibility, security, optimization, tests, browser QA.
9. Deployment only after owner approval and environment readiness.

Boleh mengubah urutan bila dependency atau audit repository mengharuskannya. Jelaskan alasannya dan update roadmap.

### Tahap E — Verification (wajib, bukan opsional)

Untuk setiap milestone:
- jalankan lint jika tersedia;
- jalankan typecheck;
- jalankan unit/integration/e2e test yang relevan;
- jalankan production build pada tahap yang sesuai;
- buka website di browser jika browser tool tersedia;
- periksa screenshot desktop dan mobile;
- coba seluruh kontrol utama dengan klik/keyboard/touch;
- periksa console/network error;
- periksa loading, empty, error, disabled, dan fallback states;
- catat hasil aktual, bukan asumsi.

Jika tidak tersedia browser automation atau test runner, jelaskan metode pemeriksaan alternatif dan sisa risiko.

### Tahap F — Handover

Setelah milestone, update `IMPLEMENTATION-STATUS.md` atau dokumen status serupa. Laporkan:
1. pekerjaan selesai;
2. fitur yang benar-benar berfungsi;
3. fitur yang belum selesai/masih placeholder;
4. file penting yang dibuat/diubah;
5. perintah install/run/lint/test/build;
6. hasil command dan tes;
7. batasan aset, model, dan data;
8. keputusan yang memerlukan pemilik;
9. milestone berikutnya.

---

## 13. CHECKPOINT PERSETUJUAN PEMILIK

Minta persetujuan eksplisit untuk:
- perubahan besar pada arah art direction atau brand;
- mengubah interpretasi blueprint atau bentuk villa secara material;
- memilih aset komersial berbayar atau service berbiaya;
- membuat backend atau menyimpan data pengunjung;
- integrasi WhatsApp, email, CRM, analytics beridentitas, payment, booking, login;
- memasukkan fakta aktual seperti harga, alamat, lokasi, status izin, atau ketersediaan;
- deploy ke domain/hosting produksi atau mengubah DNS;
- tindakan destruktif, overwrite, atau penghapusan data;
- menurunkan fitur P0 atau menggantinya dengan gambar statis.

Untuk keputusan implementasi rutin yang tidak mengubah scope, Claude boleh mengambil keputusan profesional terbaik dan mendokumentasikannya.

---

## 14. DEFINITION OF DONE — CHECKLIST PENERIMAAN

Sebuah milestone hanya boleh dinyatakan selesai jika checklist yang relevan terpenuhi.

### Produk dan fungsi
- [ ] User journey utama dapat diselesaikan dari awal ke akhir.
- [ ] Halaman yang dijanjikan tersedia dan navigasinya bekerja.
- [ ] Tidak ada CTA atau kontrol yang tampak aktif tetapi tidak memiliki fungsi.
- [ ] Data yang ditampilkan memiliki sumber dan status yang jelas.
- [ ] Form menunjukkan status yang jujur dan tidak mengaku mengirim jika belum ada backend.

### Visual dan responsif
- [ ] Tampilan mengikuti design system yang disetujui.
- [ ] Desktop, tablet, dan mobile diperiksa.
- [ ] Tidak ada overflow horizontal yang tidak disengaja.
- [ ] Gambar tidak pecah, salah rasio, atau memiliki watermark.
- [ ] Loading dan error state tetap terlihat premium dan jelas.

### Masterplan, denah, dan 3D
- [ ] Zoom/pan/select bekerja sesuai spesifikasi.
- [ ] Model 3D dapat dimuat dengan error handling dan fallback.
- [ ] Kontrol kamera bekerja dengan mouse dan touch bila didukung.
- [ ] Switch lantai tidak merusak scene.
- [ ] Denah 2D dapat dibaca pada ukuran layar yang relevan.
- [ ] Klaim sinkronisasi room-to-model hanya dibuat jika sudah diuji.
- [ ] Model yang dibuat dari interpretasi raster diberi status visualisasi konseptual.

### Engineering
- [ ] Lint lulus atau masalah yang tersisa didokumentasikan.
- [ ] Typecheck lulus atau masalah yang tersisa didokumentasikan.
- [ ] Test relevan lulus atau alasan tidak dapat dijalankan dijelaskan.
- [ ] Production build lulus pada tahap siap rilis.
- [ ] Tidak ada secret dalam repository.
- [ ] Dependency baru memiliki alasan dan versi yang kompatibel.

### Aksesibilitas dan performa
- [ ] Keyboard/focus state diperiksa.
- [ ] Reduced motion didukung.
- [ ] WebGL fallback tersedia.
- [ ] Aset berat di-lazy-load dan dioptimalkan.
- [ ] Tidak ada loop animasi yang membebani tanpa alasan.
- [ ] Hasil pengujian performa dilaporkan secara aktual.

### Dokumentasi dan handover
- [ ] README dan petunjuk run diperbarui.
- [ ] Implementation status diperbarui.
- [ ] Aset eksternal dicatat pada manifest.
- [ ] Limitasi, asumsi, dan pekerjaan tersisa ditulis jelas.

---

## 15. PENGGUNAAN CLAUDE CODE DAN PENGELOLAAN KONTEKS

- Pilih model Opus paling kuat yang benar-benar tersedia pada akun Claude dan kompatibel dengan Claude Code saat sesi berjalan. Jangan hardcode model ID yang belum diverifikasi.
- Gunakan Plan Mode untuk discovery dan perubahan arsitektur besar.
- Bagi pekerjaan menjadi task yang dapat diperiksa; jangan meminta implementasi total sekali jalan.
- Setelah perubahan penting, baca diff dan jalankan pemeriksaan relevan.
- Pertahankan catatan status agar sesi baru dapat melanjutkan pekerjaan tanpa mengulang atau mengarang konteks.
- Jangan menganggap seluruh paket dokumentasi otomatis terbaca hanya karena `CLAUDE.md` terbuka. Buka file yang dirujuk sebelum mengerjakan domain terkait.
- Jika konteks percakapan menipis, simpulkan status pekerjaan di `IMPLEMENTATION-STATUS.md`, bukan dengan menghapus aturan proyek.
- Jangan membuang PRD atau mengubah kebutuhan diam-diam untuk menghemat token.

---

## 16. PERINTAH DAN SCRIPT

Pertama periksa `package.json` dan package manager yang sudah ada. Contoh berikut hanya kandidat, bukan jaminan tersedia:

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
```

Gunakan padanan yang sesuai dengan repository (`pnpm`, `yarn`, atau `bun`) bila sudah ditetapkan. Jangan mengklaim command berhasil sebelum benar-benar dijalankan dan hasilnya diperiksa.

---

## 17. FORMAT LAPORAN CLAUDE SETIAP SELESAI BEKERJA

Gunakan format ringkas namun konkret:

### Status
`SELESAI`, `SEBAGIAN`, atau `TERBLOKIR` — jangan gunakan “done” bila fitur belum lengkap.

### Yang berubah
- daftar fitur yang dibuat/diperbaiki;
- daftar file penting yang diubah;
- perilaku yang bisa diuji pengguna.

### Verifikasi
- command yang dijalankan;
- hasil lint/typecheck/test/build;
- pemeriksaan browser dan ukuran layar;
- error yang masih ada.

### Keterbatasan
- data/aset placeholder;
- akurasi model/denah yang belum diverifikasi;
- fitur yang belum diimplementasikan;
- keputusan yang masih membutuhkan pemilik.

### Langkah berikutnya
Sebutkan milestone paling masuk akal berikutnya beserta alasan dan dependensinya.

---

## 18. INSTRUKSI TERAKHIR — PRIORITAS MUTLAK

Saat memulai proyek, jangan langsung membuat halaman secara terburu-buru. Baca dokumen, periksa repository, pahami blueprint, lakukan riset resmi, lalu tunjukkan rencana dan arah visual.

**Urutan nilai yang tidak boleh dibalik:**
1. Kesetiaan pada tujuan dan dokumen produk.
2. Kebenaran data dan kejujuran terhadap asumsi.
3. Kualitas visual dan arsitektur pengalaman.
4. Fungsi interaksi yang nyata.
5. Kualitas 3D yang stabil dan dapat digunakan.
6. Responsivitas, aksesibilitas, dan performa.
7. Kualitas engineering dan kemudahan pemeliharaan.

Jangan mengorbankan fitur inti demi efek visual. Jangan mengorbankan kejujuran data demi presentasi. Jangan menyatakan sesuatu berfungsi sebelum diuji.

**Hasil akhir yang dituju: Serenity Hills harus terasa seperti sebuah kawasan hunian premium virtual yang dapat dieksplorasi, dengan masterplan, villa, denah, visual 3D, animasi yang hidup, dan pengalaman pengguna yang benar-benar berfungsi.**
