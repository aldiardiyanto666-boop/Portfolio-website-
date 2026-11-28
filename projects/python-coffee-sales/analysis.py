"""
Analisis Penjualan Coffee Shop - Q1 2025 (data fiktif)
======================================================
Pertanyaan bisnis:
  1. Bagaimana tren omzet harian selama Januari - Maret 2025?
  2. Menu apa yang paling berkontribusi ke omzet?
  3. Jam dan hari apa paling ramai (untuk penjadwalan shift barista)?
  4. Apakah pola jam belanja berubah saat Ramadan (Maret 2025)?

Jalankan:  python analysis.py
Output:    charts/*.png dan ringkasan angka di terminal
"""
from pathlib import Path
import json

import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.ticker as mtick
import matplotlib.dates as mdates

BASE = Path(__file__).parent
DATA = BASE / "data" / "penjualan_kopi_q1_2025.csv"
OUT = BASE / "charts"
OUT.mkdir(exist_ok=True)

TEAL, TEAL_LIGHT, ORANGE, INK, MUTED, GRID = "#1f7a8c", "#9cc9d1", "#f47230", "#1b2733", "#5b6b78", "#e3e8ec"
plt.rcParams.update({
    "font.family": "Inter", "font.size": 10, "axes.edgecolor": GRID, "axes.labelcolor": MUTED,
    "xtick.color": MUTED, "ytick.color": MUTED, "axes.spines.top": False, "axes.spines.right": False,
    "axes.grid": True, "grid.color": GRID, "grid.linewidth": 0.8, "axes.axisbelow": True,
    "axes.titleweight": "bold", "axes.titlesize": 12, "axes.titlecolor": INK, "axes.titlelocation": "left",
    "figure.dpi": 150, "savefig.bbox": "tight", "savefig.facecolor": "white",
})
rupiah_juta = mtick.FuncFormatter(lambda v, _: f"Rp{v/1e6:.0f} jt" if v >= 1e6 else f"Rp{v/1e3:.0f} rb")

# ------------------------------------------------------------------ 1. Load & cleaning
raw = pd.read_csv(DATA)
print(f"Baris mentah        : {len(raw):,}")

df = raw.drop_duplicates().copy()                       # baris dobel dari export POS
print(f"Duplikat dihapus    : {len(raw) - len(df):,}")

df["item"] = df["item"].str.strip().str.title()           # 'ROTI MENTEGA ' -> 'Roti Mentega'
df["item"] = df["item"].replace({"Pain Au Chocolat": "Pain au Chocolat"})
missing_pay = df["metode_bayar"].isna().sum()
df["metode_bayar"] = df["metode_bayar"].fillna("Tidak Tercatat")
print(f"Metode bayar kosong : {missing_pay} (diisi 'Tidak Tercatat')")

df["tanggal"] = pd.to_datetime(df["tanggal"])
df["jam_int"] = df["jam"].str[:2].astype(int)
df["hari"] = df["tanggal"].dt.dayofweek
df["bulan"] = df["tanggal"].dt.to_period("M")

# ------------------------------------------------------------------ 2. KPI utama
omzet = df["subtotal"].sum()
n_order = df["order_id"].nunique()
aov = omzet / n_order
items_per_order = df.groupby("order_id")["qty"].sum().mean()
monthly = df.groupby("bulan")["subtotal"].sum()

# ------------------------------------------------------------------ 3. Tren omzet harian
daily = df.groupby("tanggal")["subtotal"].sum()
ma7 = daily.rolling(7).mean()
fig, ax = plt.subplots(figsize=(8, 3.6))
ax.plot(daily.index, daily.values, color=TEAL_LIGHT, lw=1.2, label="Omzet harian")
ax.plot(ma7.index, ma7.values, color=TEAL, lw=2.2, label="Rata-rata 7 hari")
ax.axvspan(pd.Timestamp("2025-03-01"), pd.Timestamp("2025-03-31"), color="#f4f6f8", zorder=0)
ax.set_ylim(top=ax.get_ylim()[1] * 1.08)
ax.text(pd.Timestamp("2025-03-02"), ax.get_ylim()[1] * 0.98, "Ramadan", color=MUTED, va="top", fontsize=9)
ax.yaxis.set_major_formatter(rupiah_juta)
ax.set_title("Omzet harian Januari - Maret 2025")
ax.xaxis.set_major_locator(mdates.MonthLocator())
ax.xaxis.set_minor_locator(mdates.WeekdayLocator(byweekday=0))
ax.xaxis.set_major_formatter(mdates.DateFormatter("%b %Y"))
ax.legend(frameon=False, loc="upper left", ncol=2)
fig.savefig(OUT / "01_tren_omzet_harian.png")
plt.close(fig)

# ------------------------------------------------------------------ 4. Kontribusi menu
top = df.groupby("item")["subtotal"].sum().sort_values().tail(10)
share = top / omzet
fig, ax = plt.subplots(figsize=(8, 4.2))
bars = ax.barh(top.index, top.values, color=TEAL, height=0.62)
bars[-1].set_color(ORANGE)
for b, s in zip(bars, share):
    ax.text(b.get_width() * 1.01, b.get_y() + b.get_height() / 2, f"{s:.1%}", va="center", fontsize=9, color=INK)
ax.xaxis.set_major_formatter(rupiah_juta)
ax.grid(axis="y", visible=False)
ax.set_title("10 menu dengan omzet tertinggi (label = % dari total omzet)")
fig.savefig(OUT / "02_top_menu.png")
plt.close(fig)

# ------------------------------------------------------------------ 5. Heatmap jam x hari
hari_label = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]
n_days = df.groupby("hari")["tanggal"].nunique()
heat = (df.drop_duplicates("order_id").pivot_table(index="hari", columns="jam_int", values="order_id",
                                                     aggfunc="count").div(n_days, axis=0))
fig, ax = plt.subplots(figsize=(8, 3.4))
im = ax.imshow(heat.values, cmap="GnBu", aspect="auto")
ax.set_yticks(range(7), hari_label)
ax.set_xticks(range(len(heat.columns)), [f"{h:02d}" for h in heat.columns])
ax.grid(False)
for s in ax.spines.values():
    s.set_visible(False)
cb = fig.colorbar(im, ax=ax, fraction=0.03, pad=0.02)
cb.outline.set_visible(False)
cb.set_label("rata-rata order / jam", color=MUTED)
ax.set_title("Rata-rata jumlah order per jam (jam buka 07.00 - 22.00)")
fig.savefig(OUT / "03_heatmap_jam_hari.png")
plt.close(fig)

# ------------------------------------------------------------------ 6. Pola jam: normal vs Ramadan
orders_only = df.drop_duplicates("order_id")
is_ram = orders_only["tanggal"] >= "2025-03-01"
prof_normal = orders_only[~is_ram].groupby("jam_int").size() / orders_only[~is_ram]["tanggal"].nunique()
prof_ram = orders_only[is_ram].groupby("jam_int").size() / orders_only[is_ram]["tanggal"].nunique()
fig, ax = plt.subplots(figsize=(8, 3.4))
ax.plot(prof_normal.index, prof_normal.values, color=TEAL, lw=2.2, marker="o", ms=4)
ax.plot(prof_ram.index, prof_ram.values, color=ORANGE, lw=2.2, marker="o", ms=4)
ax.text(prof_normal.index[1] + 0.2, prof_normal.values[1] + 0.4, "Jan - Feb", color=INK, fontsize=9)
ax.text(prof_ram.index[-5] + 0.2, prof_ram.values[-5] + 0.4, "Maret (Ramadan)", color=INK, fontsize=9)
ax.set_xticks(prof_normal.index, [f"{h:02d}" for h in prof_normal.index])
ax.set_ylabel("order per jam")
ax.set_title("Pergeseran jam ramai saat Ramadan")
fig.savefig(OUT / "04_pola_jam_ramadan.png")
plt.close(fig)

# ------------------------------------------------------------------ 7. Ringkasan
morning_normal = prof_normal.loc[7:11].sum()
morning_ram = prof_ram.loc[7:11].sum()
evening_normal = prof_normal.loc[17:21].sum()
evening_ram = prof_ram.loc[17:21].sum()
cat_share = (df.groupby("kategori")["subtotal"].sum() / omzet).round(3).to_dict()
pay_share = (orders_only["metode_bayar"].value_counts(normalize=True)).round(3).to_dict()
weekend = heat.loc[[5, 6]].sum(axis=1).mean() / heat.loc[0:4].sum(axis=1).mean() - 1

summary = {
    "omzet_total": int(omzet), "jumlah_order": int(n_order), "aov": round(aov),
    "item_per_order": round(items_per_order, 2),
    "omzet_bulanan": {str(k): int(v) for k, v in monthly.items()},
    "top_menu": top.index[-1], "top_menu_share": round(share.iloc[-1], 3),
    "kategori_share": cat_share, "metode_bayar_share": pay_share,
    "weekend_uplift": round(weekend, 3),
    "pagi_turun_ramadan": round(morning_ram / morning_normal - 1, 3),
    "malam_naik_ramadan": round(evening_ram / evening_normal - 1, 3),
    "jam_tersibuk": int(prof_normal.idxmax()),
}
print(json.dumps(summary, indent=2, ensure_ascii=False))
(BASE / "summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False))
