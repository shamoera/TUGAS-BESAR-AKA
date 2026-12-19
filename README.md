# Binary Search Iteratif vs Rekursif — Tugas Besar Analisis Kompleksitas Algoritma

Topik 54: implementasi Binary Search versi **iteratif** dan **rekursif** untuk mencari data jumlah penduduk per wilayah/tahun yang sudah terurut, lalu membandingkan efisiensinya (kompleksitas waktu dan running time).

Mata kuliah Analisis Kompleksitas Algoritma, S1 Informatika, Telkom University, Semester Ganjil 2026/2027.

## Fitur aplikasi
1. Antarmuka utama (web, tanpa instalasi).
2. Pilihan algoritma: iteratif, rekursif (plus Linear Search sebagai pembanding opsional).
3. Ukuran input (n) ditentukan pengguna, mis. `1,10,100,1000,10000`, dengan skenario terbaik / rata-rata / terburuk.
4. Tabel perbandingan running time (ns per pencarian) beserta rasio rekursif/iteratif.
5. Grafik running time (canvas, skala log otomatis untuk rentang n yang lebar).
6. Tambahan: unggah CSV sendiri (`wilayah,tahun,jumlah`), jejak langkah pencarian (lo, hi, mid), kedalaman rekursi, ekspor hasil ke CSV, mode gelap/terang.

## Struktur
```
index.html          antarmuka
style.css           gaya tampilan
algorithms.js       Binary Search iteratif & rekursif, Linear Search, trace, pembangkit data
app.js              logika UI, benchmark, grafik
bench/benchmark.js  benchmark Node.js (sumber data tabel/grafik laporan)
bench/hasil.json    hasil benchmark yang dipakai di laporan
data/bps_penduduk_2025.csv  data BPS 2025 (455 baris) dalam format wilayah,tahun,jumlah, terurut menaik
data/bps_2025.js            data yang sama untuk dipakai langsung oleh aplikasi
bench/benchmark_bps.js      benchmark pada data BPS (hasil: bench/hasil_bps.json)
```

## Menjalankan
Buka `index.html` di browser (klik dua kali). Sumber data bawaan adalah data BPS 2025. Atau lewat server lokal: `python3 -m http.server` lalu buka `http://localhost:8000`.

Benchmark Node.js: `node bench/benchmark.js`

## Metode pengukuran
Waktu satu pencarian sangat kecil, jadi pencarian diulang ribuan kali per ukuran n, dirata-rata, dan diambil median dari 3 kali pengukuran. Skenario terburuk memakai target yang tidak ada di data.

## Ringkasan kompleksitas
| Algoritma | Terbaik | Rata-rata | Terburuk | Ruang |
|---|---|---|---|---|
| Binary Search iteratif | Ω(1) | Θ(log n) | O(log n) | O(1) |
| Binary Search rekursif | Ω(1) | Θ(log n) | O(log n) | O(log n) |
| Linear Search | Ω(1) | Θ(n) | O(n) | O(1) |

## Data
- **Data BPS (bawaan aplikasi):** tabel BPS "Jumlah Penduduk Menurut Provinsi, Generasi, dan Jenis Kelamin, 2025" (bps.go.id). 38 provinsi × 6 generasi × 2 jenis kelamin = 455 rekaman valid (1 sel bernilai NA dibuang, baris total INDONESIA tidak dipakai), diurutkan menaik berdasarkan jumlah penduduk.
- **Data simulasi:** untuk ukuran input besar (hingga 1.000.000) karena data BPS hanya 455 baris. Binary Search hanya bergantung pada keterurutan dan ukuran data.
- **CSV sendiri:** pilih "Unggah CSV" lalu unggah file berformat `wilayah,tahun,jumlah`.
