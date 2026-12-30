import { Router } from 'express';
import { audit, db } from '../db';
import { bizId, requireAuth, requireRole } from '../auth';

export const businessRouter = Router();
businessRouter.use(requireAuth);

businessRouter.get('/me', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  res.json(db.prepare('SELECT * FROM businesses WHERE id=?').get(id));
});

businessRouter.put('/me', requireRole('owner', 'admin'), (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const allowed = ['name', 'category', 'city', 'area', 'phone', 'gstin', 'since_year'] as const;
  const sets: string[] = []; const vals: unknown[] = [];
  for (const k of allowed) if (req.body?.[k] !== undefined) { sets.push(`${k}=?`); vals.push(req.body[k]); }
  if (!sets.length) { res.status(400).json({ error: 'Nothing to update' }); return; }
  db.prepare(`UPDATE businesses SET ${sets.join(',')} WHERE id=?`).run(...vals, id);
  audit(req.user!.id, id, 'business.update', sets.join(','));
  res.json(db.prepare('SELECT * FROM businesses WHERE id=?').get(id));
});

/** Dashboard: today sales/profit/bills, khata pending, low stock, trust. */
businessRouter.get('/dashboard', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const today = db.prepare(`SELECT COUNT(*) bills, COALESCE(SUM(total),0) sales,
    COALESCE(SUM(profit),0) profit FROM bills WHERE business_id=? AND date(created_at)=date('now')`).get(id);
  const khata = db.prepare('SELECT COALESCE(SUM(khata_balance),0) pending FROM customers WHERE business_id=?').get(id) as { pending: number };
  const lowStock = db.prepare('SELECT * FROM products WHERE business_id=? AND stock<=low_stock_at ORDER BY stock ASC LIMIT 20').all(id);
  const biz = db.prepare('SELECT trust_score, plan FROM businesses WHERE id=?').get(id);
  res.json({ today, khata_pending: khata.pending, low_stock: lowStock, ...(biz as object) });
});

/** Business Passport — trust score from real activity, recomputed on read. */
businessRouter.get('/passport', (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const biz = db.prepare('SELECT * FROM businesses WHERE id=?').get(id) as Record<string, unknown>;
  const bills = (db.prepare('SELECT COUNT(*) c FROM bills WHERE business_id=?').get(id) as { c: number }).c;
  const customers = (db.prepare('SELECT COUNT(*) c FROM customers WHERE business_id=?').get(id) as { c: number }).c;
  const connections = (db.prepare('SELECT COUNT(*) c FROM network_connections WHERE business_id=?').get(id) as { c: number }).c;
  const years = biz.since_year ? Math.max(0, new Date().getFullYear() - Number(biz.since_year)) : 0;
  const score = Math.min(100, Math.round(30 + Math.min(25, bills) + Math.min(15, customers * 2)
    + Math.min(15, connections * 3) + Math.min(15, years * 2)));
  db.prepare('UPDATE businesses SET trust_score=? WHERE id=?').run(score, id);
  res.json({ business: { ...biz, trust_score: score }, trust_score: score,
    signals: { bills, customers, connections, years_in_business: years } });
});
