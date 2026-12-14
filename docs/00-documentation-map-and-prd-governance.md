# 00 — Documentation Map & PRD Governance

Dokumen ini menjadi indeks operasional untuk seluruh dokumen produk dan engineering Serenity Hills. Baca bersama `CLAUDE.md` (master directive) dan `PRD.md` (product requirements utama).

## 1. Peran setiap dokumen

| Dokumen | Pertanyaan yang dijawab | Dipakai saat |
|---|---|---|
| `CLAUDE.md` | Siapa Claude dalam proyek ini, apa yang dibangun, aturan apa yang wajib dipatuhi, dan bagaimana bekerja? | Setiap sesi dan setiap task |
| `PRD.md` | Produk apa yang dibutuhkan, untuk siapa, fitur apa yang harus ada, dan bagaimana keberhasilannya dinilai? | Discovery, scope, acceptance |
| `docs/01-project-brief.md` | Mengapa produk ini ada dan positioning apa yang harus dijaga? | Brand, product direction |
| `docs/02-information-architecture.md` | Halaman apa saja yang ada dan bagaimana pengguna berpindah? | Routing, navigation, user journeys |
| `docs/03-functional-requirements.md` | Apa perilaku spesifik setiap fitur? | Component logic, interaction states |
| `docs/04-visual-design-system.md` | Seperti apa tampilan, komposisi, tipografi, warna, dan komponen? | UI design and implementation |
| `docs/05-3d-world-and-masterplan.md` | Bagaimana representasi kawasan 2D/3D dan scene disusun? | Masterplan and estate scene |
| `docs/06-villa-blueprint-spec.md` | Apa yang boleh dan tidak boleh disimpulkan dari blueprint villa? | Villa model and floor-plan viewer |
| `docs/07-motion-and-living-world.md` | Bagaimana UI dan lingkungan dianimasikan? | Motion and 3D environment |
| `docs/08-technical-architecture.md` | Stack dan struktur software apa yang disarankan? | Architecture and setup |
| `docs/09-data-model-and-content.md` | Bagaimana data kawasan, rumah, lantai, ruang, dan status konten disimpan? | Schema, seed content, CMS-ready model |
| `docs/10-asset-research-and-licensing.md` | Aset visual apa yang dibutuhkan dan bagaimana memastikan penggunaannya sah? | Research, sourcing, modeling |
| `docs/11-performance-accessibility-seo.md` | Bagaimana menjaga site cepat, accessible, responsive, dan mudah ditemukan? | All implementation and QA |
| `docs/12-security-and-privacy.md` | Bagaimana mengelola data, form, secret, dan integrasi? | Contact form, backend, integrations |
| `docs/13-testing-and-acceptance.md` | Bagaimana membuktikan fitur bekerja dan memenuhi kebutuhan? | Every milestone and release |
| `docs/14-implementation-roadmap.md` | Apa urutan pembangunan dan dependensinya? | Planning and delivery |
| `docs/15-deployment-and-operations.md` | Bagaimana aplikasi dibangun, dikonfigurasi, dan dirilis? | Deployment and maintenance |
| `docs/16-assumptions-risks-decisions.md` | Hal apa yang belum diketahui, apa risikonya, dan keputusan apa yang sudah dibuat? | Every discovery and scope change |

## 2. Kapan Claude wajib membaca dokumen tertentu

- **Kickoff / sesi pertama:** semua dokumen di root, `docs/01`–`docs/16`, semua file `project-data/`, seluruh `prompts/`, blueprint note, dan blueprint asli.
- **Membuat halaman atau navigasi:** `PRD.md`, `docs/01`, `docs/02`, `docs/03`, `docs/04`, `docs/09`, `docs/11`, `docs/13`.
- **Membangun masterplan:** `PRD.md`, `docs/03`, `docs/05`, `docs/08`, `docs/09`, `docs/10`, `docs/11`, `docs/13`, `docs/16`.
- **Merekonstruksi villa dan denah:** `docs/05`, `docs/06`, `docs/08`, `docs/09`, `docs/10`, `docs/11`, `docs/13`, blueprint asli.
- **Membuat animasi:** `docs/04`, `docs/07`, `docs/08`, `docs/11`, `docs/13`.
- **Membuat form atau integrasi:** `docs/03`, `docs/08`, `docs/09`, `docs/12`, `docs/13`, `docs/15`.
- **Persiapan rilis:** semua dokumen relevan, terutama `docs/10`–`docs/16`.

## 3. Aturan perubahan dokumentasi

1. Kebutuhan baru dari pemilik harus diperbarui di `PRD.md` atau spesifikasi domain yang terkait.
2. Perubahan scope harus direfleksikan di roadmap dan acceptance criteria.
3. Perubahan asumsi, angka konsep, atau keputusan arsitektur dicatat di `docs/16-assumptions-risks-decisions.md`.
4. Jangan mengubah dokumen agar tampak seolah implementasi yang belum ada sudah selesai.
5. Setiap milestone harus memperbarui status implementasi secara nyata.
6. Bila ada konflik, ikuti hirarki di `CLAUDE.md` Bagian 4 dan ajukan keputusan yang berdampak besar kepada pemilik.

## 4. Label status implementasi

Gunakan satu status yang jelas untuk setiap requirement utama:

- `NOT STARTED` — belum dikerjakan.
- `IN PROGRESS` — sedang dikerjakan.
- `IMPLEMENTED` — kode sudah dibuat tetapi belum seluruh verifikasi selesai.
- `VERIFIED` — perilaku diuji dan acceptance criteria terkait terpenuhi.
- `BLOCKED` — terhenti karena dependency, akses, data, atau keputusan.
- `DEFERRED` — sengaja dipindahkan ke fase berikutnya dengan alasan.

Jangan menyamakan `IMPLEMENTED` dengan `VERIFIED`.

## 5. Prinsip perubahan berkelanjutan

Dokumentasi adalah kontrak kerja yang hidup. Claude boleh memperbaiki atau memperjelas dokumen ketika menemukan informasi baru, tetapi harus mencatat alasan, dampak ke scope, dan status persetujuannya. Jangan menghilangkan kebutuhan hanya karena implementasinya sulit; ajukan alternatif beserta konsekuensinya.
