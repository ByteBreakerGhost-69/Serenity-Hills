# Spesifikasi Elevasi — Private Villa

Target terukur untuk model villa, diambil dari **tampak depan** dan **tampak samping** blueprint referensi (`reference-assets/blueprints/Serenity Hills Luxury Villa Blueprint.png`). Data mesin ada di `scripts/blender/elevation-spec.json`, dipakai oleh skrip Blender dan `scripts/compare-elevation.mjs`. Crop elevasi (turunan, file asli tidak diubah) ada di `reference-assets/elevations/`.

> Ini spesifikasi visualisasi konseptual, bukan gambar kerja. Blueprint adalah raster tanpa dimensi per elemen. Semua angka di bawah adalah hasil ukur piksel dan menyimpan ketidakpastian ±1–2 px (≈ ±0.1 m).

## 1. Normalisasi skala

| Hal | Nilai | Status |
|---|---|---|
| Catatan tinggi di gambar | ±12.50 m, garis ukur dari y=916 px (tanah) ke y=771 px | Catatan grafis |
| Skala dari catatan ±12.50 m | 0.0862 m/px → dinding depan ≈ **31.5 m** | Terukur, melebihi kavling 30 m |
| **Skala dipakai** | Dinding fasad (365 px) = **28.0 m** → **0.07671 m/px** | Keputusan pemilik 2026-12-15 |
| Akibatnya | Tinggi bubungan tertinggi ≈ **12.0 m** (catatan ±12.50 m berakhir ±14 px di bawah bubungan, ≈ 11.1 m) | Turunan |

**Koreksi atas estimasi Fase 0.** Estimasi saya sebelumnya, "tinggi total ≈ 11.3 m", berasal dari pembacaan kasar. Pengukuran ini memberi **≈ 12.0 m sampai bubungan** dan **≈ 11.1 m sampai ujung garis ukur ±12.50 m**.

Tampak samping juga terukur **365 px** antar-dinding. Bangunan menurut elevasi berarti hampir persegi, **28 × 28 m**. Sebagai pembanding, denah lantai 1 sekarang ±27.4 m lebar dan lantai 2 ±27.3 m dalam, jadi selisihnya ≤3%.

## 2. Ketinggian (meter dari tanah)

| Elemen | Tinggi | Status |
|---|---|---|
| Atas plinth / lantai dasar | 0.61 | Terukur |
| Ambang & kepala jendela lantai 1 | 1.23 – 4.30 | Terukur |
| Pita kanopi lantai dasar | 4.68 – 5.14 | Terukur |
| Level lantai 2 | ≈ 4.91 (lantai 1 ≈ 4.3 m lantai-ke-lantai) | Terukur (dari pita kanopi) |
| Railing balkon | lantai 5.06 → atas 6.21 (≈ 1.15 m) | Terukur (tampak samping) |
| Ambang & kepala jendela lantai 2 | 5.22 – 8.36 | Terukur |
| Teritis atap utama | 8.52 (lantai 2 ≈ 3.6 m) | Terukur |
| Teritis atap tengah (portico) | 9.97 | Terukur |
| Bubungan sayap depan (tampak samping) | 10.36 | Terukur |
| Bubungan atap utama | 11.66 | Terukur |
| Bubungan atap tengah (tertinggi) | 12.04 | Terukur |

Tiga tingkat atap: **tengah 12.04**, **utama 11.66**, **sayap depan 10.36**, plus **pita kanopi** di 4.7–5.1 m.

## 3. Lebar & komposisi tampak depan (x dari sumbu tengah fasad)

| Elemen | Posisi / ukuran | Status |
|---|---|---|
| Dinding fasad | −14.0 … +14.0 (28.0 m) | Terukur (normalisasi) |
| Teritis atap utama | 31.84 m terukur (overhang 1.92 m/sisi) | Terukur, **melebihi kavling** |
| Teritis atap utama dipakai | overhang **1.0 m/sisi** → 30.0 m | **Asumsi:** dibatasi agar muat kavling 30 m |
| Atap tengah (portico) | lebar teritis 15.42 m, terpusat | Terukur |
| Pita kanopi | 30.07 m (overhang ±1.0 m) | Terukur |
| Portico | double-height, lebar luar ≈ 11.5 m, dua pier persegi ≈ 0.9 m di x ≈ ±5.3 m | Terukur |
| Pilaster | di antara bay portico (±2.5 m) | Terukur, lebar ≈ 0.5 m |

### Bay jendela (sama di lantai 1 dan lantai 2): 7 bay

| Bay | x (m) | Panel | Lantai 1 |
|---|---|---|---|
| luar-kiri | −13.8 … −11.7 | 1 | jendela |
| sayap-kiri | −11.7 … −6.6 | 4 | jendela |
| sisi portico kiri | −4.8 … −2.6 | 2 | jendela |
| tengah | −1.9 … +2.0 | 4 | **pintu ganda** + transom |
| sisi portico kanan | +2.9 … +4.9 | 2 | jendela |
| sayap-kanan | +6.9 … +11.2 | 4 | (lihat §5, garasi) |
| luar-kanan | +11.8 … +13.8 | 1 | (lihat §5, garasi) |

## 4. Tampak samping

| Elemen | Ukuran | Status |
|---|---|---|
| Kedalaman dinding | 28.0 m | Terukur |
| Volume tengah dua lantai | 14.0 m, kaca besar di lantai 2 | Terukur |
| Balkon lantai 2 | dua ujung (belakang ≈ 6.1 m, depan ≈ 7.9 m panjang), railing kaca/terbuka ≈ 1.15 m | Terukur |
| Atap | tengah (bubungan 12.0) + sayap depan lebih rendah (10.4) | Terukur |
| Arah pandang | dari kiri, depan villa di sisi kanan gambar | **Asumsi** (gambar tidak menyebut sisi) |

## 5. Konflik yang tersisa (belum diputuskan)

1. **Garasi vs ritme bay.** Pemilik memilih garasi tetap di depan-kanan (denah). Sayap kanan + bay luar kanan elevasi hanya ≈ 6.9 m lebar (x +6.9 … +13.8). Empat pintu garasi di sana masing-masing ≈ 1.7 m, terlalu sempit untuk mobil (umumnya ≥ 2.4 m). Di denah, garasi 10.2 m lebar dan menjorok ±4 m ke depan dari fasad, sehingga tidak muncul di elevasi yang simetris. Perlu keputusan sebelum Fase 2.
2. **Portico vs denah.** Portico elevasi ≈ 11.5 m lebar. Di denah, zona tangga + foyer selebar ≈ 11.2 m (x 10.4–21.6) cocok, tetapi "Teras Depan" hanya 6 m. Portico diselaraskan dengan zona tangga + foyer.
3. **Balkon belakang** terlihat di tampak samping, tetapi tidak ada di denah lantai 2. Belum dimodelkan sampai dikonfirmasi.
4. **Teritis** terukur 1.92 m/sisi melewati batas kavling. Dibatasi 1.0 m (asumsi di §3).

## 6. Kriteria lulus (Fase 2)

Dibandingkan dengan elevasi **ternormalisasi** melalui `scripts/compare-elevation.mjs` (kamera ortografis):

- Lebar dan tinggi siluet menyimpang **≤ 3%** dari target §2–§4.
- Jumlah bay per lantai **sama persis: 7**.
- **3 tingkat atap + pita kanopi** terlihat.
- Portico **double-height** dengan **pier persegi**.
- Balkon dengan railing kaca ada.
- Overlay 50% dinilai dengan mata telanjang sebagai "satu bangunan yang sama".
