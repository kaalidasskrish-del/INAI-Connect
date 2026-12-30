import { Router } from 'express';
import { z } from 'zod';
import { audit, db } from '../db';
import { bizId, requireAuth } from '../auth';

export const billsRouter = Router();
billsRouter.use(requireAuth);
const schema = z.object({
  customer_id: z.number().int().optional(),
  payment: z.enum(['cash', 'upi', 'card', 'khata']).default('cash'),
  items: z.array(z.object({ product_id: z.number().int().optional(),
    name: z.string().min(1), qty: z.number().positive(), price: z.number().min(0) })).min(1),
});

billsRouter.get('/', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const limit = Math.min(200, Number(req.query.limit) || 50);
  const bills = db.prepare('SELECT * FROM bills WHERE business_id=? ORDER BY id DESC LIMIT ?').all(id, limit) as { id: number }[];
  res.json(bills.map((b) => ({ ...b,
    items: db.prepare('SELECT * FROM bill_items WHERE bill_id=?').all(b.id) })));
});

/** Create bill: decrements stock, computes profit, adds khata balance on credit. */
billsRouter.post('/', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const p = schema.safeParse(req.body);
  if (!p.success) { res.status(400).json({ error: p.error.issues[0].message }); return; }
  const d = p.data;
  if (d.payment === 'khata' && !d.customer_id) {
    res.status(400).json({ error: 'customer_id required for khata payment' }); return;
  }
  const total = d.items.reduce((s, i) => s + i.qty * i.price, 0);
  let profit = 0;
  const create = db.transaction(() => {
    for (const i of d.items) {
      if (i.product_id) {
        const prod = db.prepare('SELECT cost FROM products WHERE id=? AND business_id=?')
          .get(i.product_id, id) as { cost: number } | undefined;
        if (prod) {
          profit += i.qty * (i.price - prod.cost);
          db.prepare('UPDATE products SET stock=MAX(0,stock-?) WHERE id=?').run(i.qty, i.product_id);
        }
      }
    }
    const bill = db.prepare('INSERT INTO bills (business_id,customer_id,created_by,total,profit,payment) VALUES (?,?,?,?,?,?)')
      .run(id, d.customer_id || null, req.user!.id, total, profit, d.payment);
    const ins = db.prepare('INSERT INTO bill_items (bill_id,product_id,name,qty,price) VALUES (?,?,?,?,?)');
    for (const i of d.items) ins.run(bill.lastInsertRowid, i.product_id || null, i.name, i.qty, i.price);
    if (d.payment === 'khata' && d.customer_id) {
      db.prepare('UPDATE customers SET khata_balance=khata_balance+? WHERE id=? AND business_id=?')
        .run(total, d.customer_id, id);
      db.prepare('INSERT INTO khata_entries (business_id,customer_id,amount,note) VALUES (?,?,?,?)')
        .run(id, d.customer_id, total, `Bill #${bill.lastInsertRowid}`);
    }
    if (d.customer_id) db.prepare('UPDATE customers SET loyalty_points=loyalty_points+? WHERE id=?')
      .run(Math.floor(total / 100), d.customer_id);
    return Number(bill.lastInsertRowid);
  });
  const billId = create();
  audit(req.user!.id, id, 'bill.create', `#${billId} ₹${total} ${d.payment}`);
  res.status(201).json({ ...(db.prepare('SELECT * FROM bills WHERE id=?').get(billId) as object),
    items: db.prepare('SELECT * FROM bill_items WHERE bill_id=?').all(billId) });
});
