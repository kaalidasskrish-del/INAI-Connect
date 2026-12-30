import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db, initDb } from './db';

/** Demo seed — safe to re-run. Change all passwords before real users. */
async function seed(): Promise<void> {
  initDb();
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  if (!db.prepare('SELECT id FROM users WHERE email=?').get(adminEmail)) {
    db.prepare("INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,'admin')")
      .run('Krish (Admin)', adminEmail, await bcrypt.hash(process.env.ADMIN_PASSWORD || 'change-me-admin-password', 12));
    console.log(`Admin created: ${adminEmail}`);
  }
  if (db.prepare("SELECT id FROM users WHERE email='owner@inai.demo'").get()) {
    console.log('Demo data already present — skipping.'); return;
  }
  const biz = db.prepare(`INSERT INTO businesses (name,owner_name,category,city,area,since_year,plan,trust_score)
    VALUES ('Murugan Stores','Murugan','General store','Chennai','Mylapore',2016,'free',78)`).run();
  const bizId = Number(biz.lastInsertRowid);
  const user = db.prepare("INSERT INTO users (name,email,phone,password_hash,role,business_id) VALUES (?,?,?,?,?,?)");
  user.run('Murugan', 'owner@inai.demo', null, await bcrypt.hash('owner1234', 12), 'owner', bizId);
  user.run('Divya', 'staff@inai.demo', null, await bcrypt.hash('staff1234', 12), 'staff', bizId);
  const prod = db.prepare('INSERT INTO products (business_id,name,price,cost,stock,unit) VALUES (?,?,?,?,?,?)');
  prod.run(bizId, 'Rice 5kg', 320, 280, 24, 'bag'); prod.run(bizId, 'Milk 500ml', 30, 25, 40, 'pkt');
  prod.run(bizId, 'Sugar 1kg', 45, 38, 3, 'pkt'); prod.run(bizId, 'Tea powder 250g', 140, 115, 12, 'pkt');
  const cust = db.prepare('INSERT INTO customers (business_id,name,khata_balance) VALUES (?,?,?)');
  cust.run(bizId, 'Lakshmi', 2400); cust.run(bizId, 'Ravi', 15000);
  db.prepare('INSERT INTO suppliers (business_id,name,category,due_amount) VALUES (?,?,?,?)')
    .run(bizId, 'Chennai Wholesale Co', 'Groceries', 8500);
  db.prepare('INSERT INTO network_connections (business_id,peer_name,peer_type) VALUES (?,?,?)')
    .run(bizId, 'Chennai Wholesale Co', 'supplier');
  db.prepare('INSERT INTO ads (title,body,sponsor) VALUES (?,?,?)')
    .run('Grow with INAI Pro', 'No ads, reports and staff accounts for ₹149/month.', 'INAI');
  console.log('Demo seeded. Owner: owner@inai.demo / owner1234 · Staff: staff@inai.demo / staff1234');
}
seed().catch((e) => { console.error(e); process.exit(1); });
