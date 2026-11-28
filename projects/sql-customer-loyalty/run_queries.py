"""Jalankan semua query di queries.sql pada loyalty.db dan simpan hasilnya ke folder results/."""
from pathlib import Path
import sqlite3
import pandas as pd

BASE = Path(__file__).parent
con = sqlite3.connect(BASE / "loyalty.db")
blocks = [b.strip() for b in (BASE / "queries.sql").read_text().split(";") if "SELECT" in b]
(BASE / "results").mkdir(exist_ok=True)
for i, sql in enumerate(blocks, start=1):
    df = pd.read_sql_query(sql, con)
    df.to_csv(BASE / "results" / f"q{i}.csv", index=False)
    print(f"\n=== Q{i} ===")
    print(df.to_string(index=False))
con.close()
