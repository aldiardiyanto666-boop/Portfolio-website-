# DAX Measures - Dashboard Penjualan Multi-Cabang

Sumber data: `data_penjualan_cabang.csv` (tabel `Penjualan`: cabang, bulan, kategori, omzet, qty) + tabel `Kalender` (Date table, relasi ke `Penjualan[bulan]`).

```DAX
Total Omzet = SUM ( Penjualan[omzet] )

Item Terjual = SUM ( Penjualan[qty] )

Rata2 Harga per Item = DIVIDE ( [Total Omzet], [Item Terjual] )

Kontribusi Cabang % =
DIVIDE (
    [Total Omzet],
    CALCULATE ( [Total Omzet], ALL ( Penjualan[cabang] ) )
)

Omzet Bulan Lalu =
CALCULATE ( [Total Omzet], DATEADD ( Kalender[Date], -1, MONTH ) )

MoM Growth % = DIVIDE ( [Total Omzet] - [Omzet Bulan Lalu], [Omzet Bulan Lalu] )

Omzet Bulan Pertama =
CALCULATE ( [Total Omzet], FIRSTDATE ( ALLSELECTED ( Kalender[Date] ) ) )

Omzet Bulan Terakhir =
CALCULATE ( [Total Omzet], LASTDATE ( ALLSELECTED ( Kalender[Date] ) ) )

Growth Periode % =
DIVIDE ( [Omzet Bulan Terakhir] - [Omzet Bulan Pertama], [Omzet Bulan Pertama] )

Porsi Kopi % =
DIVIDE (
    CALCULATE ( [Total Omzet], Penjualan[kategori] = "Kopi" ),
    [Total Omzet]
)

Status Cabang =
VAR g = [Growth Periode %]
VAR maxG =
    MAXX ( ALL ( Penjualan[cabang] ), [Growth Periode %] )
RETURN
    IF ( g = maxG, "▲ Tumbuh tercepat", "● Stabil" )
```

## Halaman report
1. **Ringkasan**: 4 KPI card, line chart omzet bulanan per cabang, clustered bar omzet per kategori, matrix ringkasan cabang.
2. **Slicer**: Cabang, Kategori, Periode (sinkron di semua halaman).
