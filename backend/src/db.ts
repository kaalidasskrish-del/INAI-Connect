import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const dbPath = process.env.DATABASE_PATH || './data/inai.db';
if (dbPath !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDb(): void {
  db.exec(`
  CREATE TABLE IF NOT EXISTS businesses (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, owner_name TEXT,
    category TEXT DEFAULT 'General store', city TEXT, area TEXT, phone TEXT,
    gstin TEXT, since_year INTEGER, plan TEXT NOT NULL DEFAULT 'free',
    trust_score INTEGER NOT NULL DEFAULT 50, created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE, phone TEXT, password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin','owner','staff')),
    business_id INTEGER REFERENCES businesses(id) ON DELETE SET NULL,
    active INTEGER NOT NULL DEFAULT 1, created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT, business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL, sku TEXT, price REAL NOT NULL DEFAULT 0, cost REAL NOT NULL DEFAULT 0,
    stock REAL NOT NULL DEFAULT 0, unit TEXT DEFAULT 'pcs', low_stock_at REAL DEFAULT 5,
    created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT, business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL, phone TEXT, khata_balance REAL NOT NULL DEFAULT 0,
    loyalty_points INTEGER NOT NULL DEFAULT 0, created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT, business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    customer_id INTEGER REFERENCES customers(id), created_by INTEGER REFERENCES users(id),
    total REAL NOT NULL, profit REAL NOT NULL DEFAULT 0,
    payment TEXT NOT NULL DEFAULT 'cash' CHECK(payment IN ('cash','upi','card','khata')),
    created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS bill_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT, bill_id INTEGER NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
    product_id INTEGER, name TEXT NOT NULL, qty REAL NOT NULL, price REAL NOT NULL);
  CREATE TABLE IF NOT EXISTS khata_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT, business_id INTEGER NOT NULL, customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    amount REAL NOT NULL, note TEXT, created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT, business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL, phone TEXT, category TEXT, due_amount REAL NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS network_connections (
    id INTEGER PRIMARY KEY AUTOINCREMENT, business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    peer_business_id INTEGER REFERENCES businesses(id), peer_name TEXT NOT NULL,
    peer_type TEXT NOT NULL DEFAULT 'supplier', status TEXT NOT NULL DEFAULT 'connected',
    created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT, business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    plan TEXT NOT NULL, amount REAL NOT NULL, status TEXT NOT NULL DEFAULT 'active',
    started_at TEXT DEFAULT (datetime('now')), renews_at TEXT);
  CREATE TABLE IF NOT EXISTS ads (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT,
    sponsor TEXT, active INTEGER NOT NULL DEFAULT 1, created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, business_id INTEGER,
    action TEXT NOT NULL, detail TEXT, created_at TEXT DEFAULT (datetime('now')));
  CREATE INDEX IF NOT EXISTS idx_products_biz ON products(business_id);
  CREATE INDEX IF NOT EXISTS idx_bills_biz ON bills(business_id, created_at);
  CREATE INDEX IF NOT EXISTS idx_customers_biz ON customers(business_id);
  `);
}

export function audit(userId: number | null, businessId: number | null, action: string, detail = ''): void {
  db.prepare('INSERT INTO audit_logs (user_id,business_id,action,detail) VALUES (?,?,?,?)')
    .run(userId, businessId, action, detail);
}
