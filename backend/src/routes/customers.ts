import { Router } from 'express';
import { z } from 'zod';
import { audit, db } from '../db';
import { bizId, requireAuth, requireRole } from '../auth';

export const customersRouter = Router();
customersRouter.use(requireAuth);
const schema = z.object({ name: z.string().min(1), phone: z.string().optional() });

customersRouter.get('/', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  res.json(db.prepare('SELECT * FROM customers WHERE business_id=? ORDER BY khata_balance DESC, name').all(id));
});

customersRouter.post('/', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const p = schema.safeParse(req.body);
  if (!p.success) { res.status(400).json({ error: p.error.issues[0].message }); return; }
  const r = db.prepare('INSERT INTO customers (business_id,name,phone) VALUES (?,?,?)')
    .run(id, p.data.name, p.data.phone || null);
  res.status(201).json(db.prepare('SELECT * FROM customers WHERE id=?').get(r.lastInsertRowid));
});

/** Khata ledger for one customer. */
customersRouter.get('/:id/khata', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const customer = db.prepare('SELECT * FROM customers WHERE id=? AND business_id=?').get(req.params.id, id);
  if (!customer) { res.status(404).json({ error: 'Customer not found' }); return; }
  res.json({ customer, entries: db.prepare(
    'SELECT * FROM khata_entries WHERE customer_id=? ORDER BY id DESC LIMIT 100').all(req.params.id) });
});

/** Add credit (+) or record repayment (−): { amount, note } */
customersRouter.post('/:id/khata', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const amount = Number(req.body?.amount);
  if (!Number.isFinite(amount) || amount === 0) { res.status(400).json({ error: 'amount (non-zero number) required' }); return; }
  const tx = db.transaction(() => {
    const r = db.prepare('UPDATE customers SET khata_balance=khata_balance+? WHERE id=? AND business_id=?')
      .run(amount, req.params.id, id);
    if (!r.changes) return false;
    db.prepare('INSERT INTO khata_entries (business_id,customer_id,amount,note) VALUES (?,?,?,?)')
      .run(id, req.params.id, amount, req.body?.note || (amount > 0 ? 'Credit' : 'Repayment'));
    return true;
  });
  if (!tx()) { res.status(404).json({ error: 'Customer not found' }); return; }
  audit(req.user!.id, id, 'khata.entry', `${req.params.id}:${amount}`);
  res.json(db.prepare('SELECT * FROM customers WHERE id=?').get(req.params.id));
});

customersRouter.delete('/:id', requireRole('owner', 'admin'), (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const r = db.prepare('DELETE FROM customers WHERE id=? AND business_id=?').run(req.params.id, id);
  if (!r.changes) { res.status(404).json({ error: 'Customer not found' }); return; }
  res.status(204).send();
});
