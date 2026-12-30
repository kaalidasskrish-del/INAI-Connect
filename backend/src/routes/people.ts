import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { audit, db } from '../db';
import { bizId, requireAuth, requireRole } from '../auth';

/* ---- Staff (owner manages; staff log in with role=staff) ---- */
export const staffRouter = Router();
staffRouter.use(requireAuth);
staffRouter.get('/', requireRole('owner', 'admin'), (req, res) => {
  const id = bizId(req, res); if (!id) return;
  res.json(db.prepare("SELECT id,name,email,phone,role,active,created_at FROM users WHERE business_id=? AND role='staff'").all(id));
});
staffRouter.post('/', requireRole('owner', 'admin'), async (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const p = z.object({ name: z.string().min(2), email: z.string().email(),
    phone: z.string().optional(), password: z.string().min(8) }).safeParse(req.body);
  if (!p.success) { res.status(400).json({ error: p.error.issues[0].message }); return; }
  if (db.prepare('SELECT id FROM users WHERE email=?').get(p.data.email.toLowerCase())) {
    res.status(409).json({ error: 'Email already registered' }); return;
  }
  const r = db.prepare("INSERT INTO users (name,email,phone,password_hash,role,business_id) VALUES (?,?,?,?, 'staff',?)")
    .run(p.data.name, p.data.email.toLowerCase(), p.data.phone || null,
      await bcrypt.hash(p.data.password, 12), id);
  audit(req.user!.id, id, 'staff.create', p.data.email);
  res.status(201).json(db.prepare('SELECT id,name,email,phone,role FROM users WHERE id=?').get(r.lastInsertRowid));
});
staffRouter.patch('/:id/active', requireRole('owner', 'admin'), (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const r = db.prepare("UPDATE users SET active=? WHERE id=? AND business_id=? AND role='staff'")
    .run(req.body?.active ? 1 : 0, req.params.id, id);
  if (!r.changes) { res.status(404).json({ error: 'Staff not found' }); return; }
  res.json({ ok: true });
});

/* ---- Suppliers ---- */
export const suppliersRouter = Router();
suppliersRouter.use(requireAuth);
suppliersRouter.get('/', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  res.json(db.prepare('SELECT * FROM suppliers WHERE business_id=? ORDER BY name').all(id));
});
suppliersRouter.post('/', requireRole('owner', 'admin'), (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const p = z.object({ name: z.string().min(1), phone: z.string().optional(),
    category: z.string().optional(), due_amount: z.number().min(0).default(0) }).safeParse(req.body);
  if (!p.success) { res.status(400).json({ error: p.error.issues[0].message }); return; }
  const r = db.prepare('INSERT INTO suppliers (business_id,name,phone,category,due_amount) VALUES (?,?,?,?,?)')
    .run(id, p.data.name, p.data.phone || null, p.data.category || null, p.data.due_amount);
  res.status(201).json(db.prepare('SELECT * FROM suppliers WHERE id=?').get(r.lastInsertRowid));
});
suppliersRouter.post('/:id/pay', requireRole('owner', 'admin'), (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const amount = Number(req.body?.amount);
  if (!Number.isFinite(amount) || amount <= 0) { res.status(400).json({ error: 'amount > 0 required' }); return; }
  const r = db.prepare('UPDATE suppliers SET due_amount=MAX(0,due_amount-?) WHERE id=? AND business_id=?')
    .run(amount, req.params.id, id);
  if (!r.changes) { res.status(404).json({ error: 'Supplier not found' }); return; }
  res.json(db.prepare('SELECT * FROM suppliers WHERE id=?').get(req.params.id));
});

/* ---- Network: connect owner-staff-customer-supplier-bank peers ---- */
export const networkRouter = Router();
networkRouter.use(requireAuth);
networkRouter.get('/', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  res.json(db.prepare('SELECT * FROM network_connections WHERE business_id=? ORDER BY id DESC').all(id));
});
networkRouter.get('/discover', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  res.json(db.prepare(`SELECT id,name,category,city,area,trust_score FROM businesses
    WHERE id<>? ORDER BY trust_score DESC LIMIT 50`).all(id));
});
networkRouter.post('/connect', requireRole('owner', 'admin'), (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const p = z.object({ peer_name: z.string().min(1),
    peer_type: z.enum(['supplier', 'customer', 'bank', 'business', 'staff']).default('supplier'),
    peer_business_id: z.number().int().optional() }).safeParse(req.body);
  if (!p.success) { res.status(400).json({ error: p.error.issues[0].message }); return; }
  const r = db.prepare('INSERT INTO network_connections (business_id,peer_business_id,peer_name,peer_type) VALUES (?,?,?,?)')
    .run(id, p.data.peer_business_id || null, p.data.peer_name, p.data.peer_type);
  audit(req.user!.id, id, 'network.connect', p.data.peer_name);
  res.status(201).json(db.prepare('SELECT * FROM network_connections WHERE id=?').get(r.lastInsertRowid));
});
