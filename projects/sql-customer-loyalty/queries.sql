-- =====================================================================
-- Analisis Pelanggan Loyal (Program Member) - Jan s.d. Jun 2025
-- Data fiktif | Engine: SQLite 3 (window function & CTE)
-- Tanggal acuan analisis: 2025-06-30
-- =====================================================================

-- Q1. Ringkasan performa member per cabang
SELECT
    b.branch_name                                   AS cabang,
    COUNT(DISTINCT t.customer_id)                   AS member_bertransaksi,
    COUNT(*)                                        AS jumlah_transaksi,
    SUM(t.amount)                                   AS total_belanja,
    ROUND(AVG(t.amount))                            AS rata2_per_transaksi,
    ROUND(1.0 * COUNT(*) / COUNT(DISTINCT t.customer_id), 1) AS kunjungan_per_member
FROM transactions t
JOIN branches b ON b.branch_id = t.branch_id
GROUP BY b.branch_name
ORDER BY total_belanja DESC;


-- Q2. Segmentasi pelanggan dengan RFM (Recency, Frequency, Monetary)
WITH rfm AS (
    SELECT
        customer_id,
        CAST(julianday('2025-06-30') - julianday(MAX(trx_date)) AS INTEGER) AS recency_hari,
        COUNT(*)      AS frequency,
        SUM(amount)   AS monetary
    FROM transactions
    GROUP BY customer_id
),
scored AS (
    SELECT *,
        NTILE(4) OVER (ORDER BY recency_hari DESC) AS r_score,   -- makin baru makin tinggi
        NTILE(4) OVER (ORDER BY frequency)         AS f_score,
        NTILE(4) OVER (ORDER BY monetary)          AS m_score
    FROM rfm
),
segmented AS (
    SELECT *,
        CASE
            WHEN r_score >= 3 AND f_score >= 3 AND m_score >= 3 THEN '1. Champions'
            WHEN r_score >= 3 AND f_score >= 2                  THEN '2. Loyal'
            WHEN r_score >= 3                                   THEN '3. Pelanggan Baru / Jarang'
            WHEN r_score <= 2 AND f_score >= 3                  THEN '4. Berisiko Pergi'
            ELSE                                                     '5. Tidak Aktif'
        END AS segmen
    FROM scored
)
SELECT
    segmen,
    COUNT(*)                                                   AS jumlah_pelanggan,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1)         AS persen_pelanggan,
    ROUND(AVG(recency_hari))                                   AS rata2_recency_hari,
    ROUND(AVG(frequency), 1)                                   AS rata2_frekuensi,
    SUM(monetary)                                              AS total_belanja,
    ROUND(100.0 * SUM(monetary) / SUM(SUM(monetary)) OVER (), 1) AS persen_omzet
FROM segmented
GROUP BY segmen
ORDER BY segmen;


-- Q3. Retensi bulanan per kohort (bulan bergabung)
WITH cohort AS (
    SELECT customer_id, strftime('%Y-%m', join_date) AS bulan_join
    FROM customers
),
activity AS (
    SELECT DISTINCT t.customer_id, c.bulan_join,
        (CAST(strftime('%Y', t.trx_date) AS INTEGER) * 12 + CAST(strftime('%m', t.trx_date) AS INTEGER))
      - (CAST(substr(c.bulan_join, 1, 4) AS INTEGER) * 12 + CAST(substr(c.bulan_join, 6, 2) AS INTEGER)) AS bulan_ke
    FROM transactions t
    JOIN cohort c ON c.customer_id = t.customer_id
),
size AS (
    SELECT bulan_join, COUNT(*) AS jumlah_member,
        -- berapa bulan yang sudah bisa diamati sampai Juni 2025
        (2025 * 12 + 6) - (CAST(substr(bulan_join, 1, 4) AS INTEGER) * 12 + CAST(substr(bulan_join, 6, 2) AS INTEGER)) AS bulan_teramati
    FROM cohort GROUP BY bulan_join
)
SELECT
    a.bulan_join,
    s.jumlah_member,
    CASE WHEN s.bulan_teramati >= 1 THEN ROUND(100.0 * SUM(a.bulan_ke = 1) / s.jumlah_member, 1) END AS retensi_bulan_1,
    CASE WHEN s.bulan_teramati >= 2 THEN ROUND(100.0 * SUM(a.bulan_ke = 2) / s.jumlah_member, 1) END AS retensi_bulan_2,
    CASE WHEN s.bulan_teramati >= 3 THEN ROUND(100.0 * SUM(a.bulan_ke = 3) / s.jumlah_member, 1) END AS retensi_bulan_3
FROM activity a
JOIN size s ON s.bulan_join = a.bulan_join
GROUP BY a.bulan_join, s.jumlah_member, s.bulan_teramati
ORDER BY a.bulan_join;


-- Q4. Rata-rata jarak antar kunjungan (hari) memakai LAG()
WITH visits AS (
    SELECT customer_id, trx_date,
        julianday(trx_date) - julianday(LAG(trx_date) OVER (PARTITION BY customer_id ORDER BY trx_date)) AS jarak_hari
    FROM transactions
)
SELECT
    CASE
        WHEN jarak_hari <= 3  THEN '1. 1-3 hari'
        WHEN jarak_hari <= 7  THEN '2. 4-7 hari'
        WHEN jarak_hari <= 14 THEN '3. 8-14 hari'
        WHEN jarak_hari <= 30 THEN '4. 15-30 hari'
        ELSE                       '5. > 30 hari'
    END AS jarak_kunjungan,
    COUNT(*) AS jumlah_kunjungan_ulang,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS persen
FROM visits
WHERE jarak_hari IS NOT NULL
GROUP BY jarak_kunjungan
ORDER BY jarak_kunjungan;


-- Q5. 10 member dengan total belanja tertinggi
SELECT
    c.customer_id,
    c.customer_name                         AS nama_member,
    b.branch_name                           AS cabang_utama,
    COUNT(*)                                AS kunjungan,
    SUM(t.amount)                           AS total_belanja,
    SUM(t.points_earned)                    AS total_poin,
    MAX(t.trx_date)                         AS kunjungan_terakhir
FROM transactions t
JOIN customers c ON c.customer_id = t.customer_id
JOIN branches  b ON b.branch_id  = c.home_branch_id
GROUP BY c.customer_id
ORDER BY total_belanja DESC
LIMIT 10;
