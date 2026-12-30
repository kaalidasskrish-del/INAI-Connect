import { Router } from 'express';
import { z } from 'zod';
import { audit, db } from '../db';
import { bizId, requireAuth, requireRole } from '../auth';

export const productsRouter = Router();
productsRouter.use(requireAuth);
const schema = z.object({ name: z.string().min(1), sku: z.string().optional(),
  price: z.number().min(0), cost: z.number().min(0).default(0),
  stock: z.number().min(0).default(0), unit: z.string().optional(), low_stock_at: z.number().optional() });

productsRouter.get('/', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const q = String(req.query.q || '');
  res.json(db.prepare('SELECT * FROM products WHERE business_id=? AND name LIKE ? ORDER BY name')
    .all(id, `%${q}%`));
});

productsRouter.post('/', requireRole('owner', 'staff', 'admin'), (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const p = schema.safeParse(req.body);
  if (!p.success) { res.status(400).json({ error: p.error.issues[0].message }); return; }
  const d = p.data;
  const r = db.prepare('INSERT INTO products (business_id,name,sku,price,cost,stock,unit,low_stock_at) VALUES (?,?,?,?,?,?,?,?)')
    .run(id, d.name, d.sku || null, d.price, d.cost, d.stock, d.unit || 'pcs', d.low_stock_at ?? 5);
  audit(req.user!.id, id, 'product.create', d.name);
  res.status(201).json(db.prepare('SELECT * FROM products WHERE id=?').get(r.lastInsertRowid));
});

productsRouter.put('/:id', requireRole('owner', 'admin'), (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const p = schema.partial().safeParse(req.body);
  if (!p.success) { res.status(400).json({ error: p.error.issues[0].message }); return; }
  const entries = Object.entries(p.data);
  if (!entries.length) { res.status(400).json({ error: 'Nothing to update' }); return; }
  const sets = entries.map(([k]) => `${k}=?`).join(',');
  const r = db.prepare(`UPDATE products SET ${sets} WHERE id=? AND business_id=?`)
    .run(...entries.map(([, v]) => v), req.params.id, id);
  if (!r.changes) { res.status(404).json({ error: 'Product not found' }); return; }
  res.json(db.prepare('SELECT * FROM products WHERE id=?').get(req.params.id));
});

/** Stock adjust: { delta: +10 restock / -2 damage } */
productsRouter.post('/:id/stock', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const delta = Number(req.body?.delta);
  if (!Number.isFinite(delta)) { res.status(400).json({ error: 'delta (number) required' }); return; }
  const r = db.prepare('UPDATE products SET stock=MAX(0, stock+?) WHERE id=? AND business_id=?')
    .run(delta, req.params.id, id);
  if (!r.changes) { res.status(404).json({ error: 'Product not found' }); return; }
  audit(req.user!.id, id, 'product.stock', `${req.params.id}:${delta}`);
  res.json(db.prepare('SELECT * FROM products WHERE id=?').get(req.params.id));
});

productsRouter.delete('/:id', requireRole('owner', 'admin'), (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const r = db.prepare('DELETE FROM products WHERE id=? AND business_id=?').run(req.params.id, id);
  if (!r.changes) { res.status(404).json({ error: 'Product not found' }); return; }
  res.status(204).send();
});
