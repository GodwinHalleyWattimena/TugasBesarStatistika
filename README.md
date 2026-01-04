# Analisis Waktu Ibadah - GBI Bethel MekarWangi

Web sederhana untuk melakukan analisis statistik tingkat kehadiran jemaat dewasa muda pada setiap sesi ibadah.

## 📋 Fitur

*   **Dashboard Statistik**: Grafik visualisasi rata-rata kehadiran per sesi.
*   **Analisis Otomatis**: Panel "Kesimpulan Analisis Statistik" yang memberikan insight teks otomatis (Rata-rata, Standar Deviasi, Tren, dll) berdasarkan data.
*   **Manajemen Data Jemaat**:
    *   Input data jemaat (Nama, Usia, Sesi).
    *   Otomatisasi pengelompokan usia (Dewasa Muda, dll).
    *   **Pagination**: Tabel navigasi simpel (10 data per halaman).
    *   Filter data berdasarkan sesi ibadah.
*   **Data Persistence**: Data tersimpan otomatis di browser (`localStorage`).
*   **Export Data**:
    *   Export Kehadiran ke Excel/CSV.
    *   Export Data Jemaat ke Excel (Multi-sheet per Sesi).

## 🚀 Cara Menggunakan

### Instalasi
1.  Pastikan semua file (`index.html`, `style.css`, `script.js`) berada dalam satu folder.
2.  Buka file `index.html` di browser (Chrome/Edge/Firefox).
3.  Tidak memerlukan server khusus, aplikasi ini berjalan dengan Vanilla JavaScript.

### Penggunaan

#### 1. Input Data
*   Masuk ke tab **Dashboard Utama** untuk input rekap per sesi.
*   Masuk ke tab **Data Detail Jemaat** untuk input data perorangan.

#### 2. Melihat Analisis
*   Lihat grafik batang di Dashboard untuk perbandingan visual.
*   Baca kartu "Kesimpulan Analisis Statistik" di bawah grafik untuk mendapatkan rangkuman otomatis mengenai:
    *   Karakteristik Kehadiran (Mean & Std Dev).
    *   Perbedaan Signifikan antar sesi.
    *   Sesi Tertinggi dan Terendah.
    *   Pola Distribusi (Tren Pagi - Sore).

#### 3. Export Laporan
*   Klik tombol **Excel** di Dashboard untuk laporan data kehadiran.
*   Klik tombol **Download Excel** di tab Jemaat untuk laporan detail (Data akan dipisah per Sheet/Tab berdasarkan sesi ibadah).

## 📁 Struktur File

```
Tubes Statistika/
├── index.html      # File HTML utama (UI & Dashboard)
├── script.js       # Logika Aplikasi & Analisis Statistik
├── style.css       # Desain Modern Glassmorphism
└── README.md       # Dokumentasi Proyek
```

## 🛠️ Teknologi

*   **HTML5 & CSS3** (Vanilla)
*   **JavaScript** (ES6+)
*   **LocalStorage API** (Penyimpanan Data)
*   **Chart.js** (Visualisasi Grafik)
*   **SheetJS (XLSX)** (Fitur Export Excel)
*   **FontAwesome** (Ikon Antarmuka)

## 💾 Penyimpanan Data

Data disimpan secara otomatis di browser menggunakan `localStorage` dengan key:
*   `attendanceData`: Data rekap kehadiran per sesi.
*   `jemaatData`: Data detail individu jemaat.

*Catatan: Jika Anda membersihkan cache browser, data akan hilang.*

## 🌐 Browser Support

Aplikasi ini mendukung browser modern (Chrome, Edge, Firefox, Safari) yang mendukung ES6 JavaScript dan Grid/Flexbox.

---

Dibuat untuk Tugas Besar Statistika - GBI Bethel MekarWangi - Godwin Halley Wattimena - 2026
