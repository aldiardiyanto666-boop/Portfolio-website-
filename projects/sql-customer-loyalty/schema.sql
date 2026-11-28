-- Skema database program member (data fiktif)
-- Engine: SQLite (query juga kompatibel dengan PostgreSQL dengan sedikit penyesuaian fungsi tanggal)

DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS branches;

CREATE TABLE branches (
    branch_id    INTEGER PRIMARY KEY,
    branch_name  TEXT NOT NULL
);

CREATE TABLE customers (
    customer_id     INTEGER PRIMARY KEY,
    customer_name   TEXT NOT NULL,
    join_date       DATE NOT NULL,
    home_branch_id  INTEGER REFERENCES branches(branch_id)
);

CREATE TABLE transactions (
    transaction_id  INTEGER PRIMARY KEY,
    customer_id     INTEGER NOT NULL REFERENCES customers(customer_id),
    branch_id       INTEGER NOT NULL REFERENCES branches(branch_id),
    trx_date        DATE NOT NULL,
    amount          INTEGER NOT NULL,   -- nilai transaksi (Rupiah)
    points_earned   INTEGER NOT NULL    -- 1 poin per Rp10.000
);

CREATE INDEX idx_trx_customer ON transactions(customer_id);
CREATE INDEX idx_trx_date     ON transactions(trx_date);
