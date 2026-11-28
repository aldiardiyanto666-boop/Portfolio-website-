# Portfolio Data Analyst: Achmad Aldi Ardiyanto

Website portfolio satu halaman (HTML, CSS, JavaScript biasa, tanpa framework) untuk posisi **Entry-level Data Analyst**.

## Isi website
- **Home**: perkenalan, foto, dan tombol kontak
- **Tentang Saya**: ringkasan dari CV, diarahkan ke Data Analyst
- **Keahlian**: Python, Excel, SQL, Power BI + soft skill
- **Proyek**: 4 studi kasus bertema F&B (klik kartu untuk melihat detail)
- **Pengalaman**: ROTI'O, Krezz Wafa, Ketua Umum OSIS
- **Pendidikan** dan **Kontak**

## Proyek (data fiktif)
| Folder | Tool | Isi |
|---|---|---|
| `projects/python-coffee-sales/` | Python | `analysis.py`, dataset CSV, 4 grafik di `charts/` |
| `projects/excel-stock-waste/` | Excel | file `.xlsx` (sheet Dashboard + Data Harian) dan gambar preview |
| `projects/sql-customer-loyalty/` | SQL | `schema.sql`, `queries.sql`, database SQLite, hasil query di `results/` |
| `projects/powerbi-branch-sales/` | Power BI | gambar dashboard, `dax_measures.md`, dataset CSV |

Menjalankan ulang analisis (butuh Python 3 + pandas + matplotlib):
```bash
python projects/python-coffee-sales/analysis.py
python projects/sql-customer-loyalty/run_queries.py
```

## Struktur folder
```
index.html          halaman utama
css/style.css       tampilan
js/main.js          menu, filter proyek, popup detail
assets/img/         foto profil
projects/           file tiap proyek
vendor/prism/       pewarna kode (Prism.js, lisensi MIT)
```

## Cara publikasi dengan GitHub Pages
1. Buka repository di GitHub, lalu klik **Settings**.
2. Pilih menu **Pages** di sebelah kiri.
3. Pada **Source**, pilih **Deploy from a branch**.
4. Pilih branch **main** dan folder **/ (root)**, lalu klik **Save**.
5. Tunggu 1–2 menit. Website akan tampil di `https://aldiardiyanto666-boop.github.io/Portfolio-website-/`.

## Mengubah isi
- Teks: edit langsung di `index.html` (setiap bagian diberi komentar, misalnya `<!-- ABOUT -->`).
- Foto: ganti file `assets/img/profile.jpg` dengan nama file yang sama.
- Warna utama: ubah `--teal` di bagian atas `css/style.css`.
