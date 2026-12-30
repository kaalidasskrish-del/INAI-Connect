import { Router } from 'express';
import { db } from '../db';
import { bizId, requireAuth, requireRole } from '../auth';

/** Admin = Krish, sole authority. Every route here is admin-only. */
export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole('admin'));

adminRouter.get('/stats', (_req, res) => {
  const one = (sql: string) => (db.prepare(sql).get() as { c: number }).c;
  res.json({
    businesses: one('SELECT COUNT(*) c FROM businesses'),
    users: one('SELECT COUNT(*) c FROM users'),
    owners: one("SELECT COUNT(*) c FROM users WHERE role='owner'"),
    staff: one("SELECT COUNT(*) c FROM users WHERE role='staff'"),
    bills: one('SELECT COUNT(*) c FROM bills'),
    gmv_inr: (db.prepare('SELECT COALESCE(SUM(total),0) c FROM bills').get() as { c: number }).c,
    paid_businesses: one("SELECT COUNT(*) c FROM businesses WHERE plan<>'free'"),
    mrr_inr: (db.prepare("SELECT COALESCE(SUM(amount),0) c FROM subscriptions WHERE status='active'").get() as { c: number }).c,
  });
});
adminRouter.get('/businesses', (_req, res) =>
  res.json(db.prepare('SELECT * FROM businesses ORDER BY id DESC LIMIT 200').all()));
adminRouter.get('/users', (_req, res) =>
  res.json(db.prepare('SELECT id,name,email,phone,role,business_id,active,created_at FROM users ORDER BY id DESC LIMIT 200').all()));
adminRouter.patch('/users/:id/active', (req, res) => {
  if (Number(req.params.id) === req.user!.id) { res.status(400).json({ error: 'Cannot disable yourself' }); return; }
  const r = db.prepare('UPDATE users SET active=? WHERE id=?').run(req.body?.active ? 1 : 0, req.params.id);
  if (!r.changes) { res.status(404).json({ error: 'User not found' }); return; }
  res.json({ ok: true });
});
adminRouter.post('/ads', (req, res) => {
  const { title, body, sponsor } = req.body || {};
  if (!title) { res.status(400).json({ error: 'title required' }); return; }
  const r = db.prepare('INSERT INTO ads (title,body,sponsor) VALUES (?,?,?)')
    .run(title, body || null, sponsor || null);
  res.status(201).json(db.prepare('SELECT * FROM ads WHERE id=?').get(r.lastInsertRowid));
});

/** Audit log: admin sees all; owner sees own business. */
export const auditRouter = Router();
auditRouter.get('/', requireAuth, requireRole('owner', 'admin'), (req, res) => {
  if (req.user!.role === 'admin' && !req.query.business_id) {
    res.json(db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 200').all()); return;
  }
  const id = bizId(req, res); if (!id) return;
  res.json(db.prepare('SELECT * FROM audit_logs WHERE business_id=? ORDER BY id DESC LIMIT 200').all(id));
});
