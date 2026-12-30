import { Router } from 'express';
import { z } from 'zod';
import { audit, db } from '../db';
import { bizId, requireAuth, requireRole } from '../auth';

export const PLANS = [
  { id: 'free', name: 'Free', price_inr: 0, period: 'forever', ads: true,
    features: ['Billing & khata', 'Stock tracking', 'Business Passport', 'Ads shown'] },
  { id: 'pro', name: 'Pro', price_inr: 149, period: 'month', ads: false,
    features: ['Everything in Free', 'No ads', 'Reports & insights', 'Staff accounts'] },
  { id: 'business', name: 'Business', price_inr: 399, period: 'month', ads: false,
    features: ['Everything in Pro', 'Network & supplier tools', 'Priority support', 'Multi-staff'] },
] as const;

export const plansRouter = Router();
plansRouter.get('/', (_req, res) => res.json(PLANS));
plansRouter.get('/current', requireAuth, (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const biz = db.prepare('SELECT plan FROM businesses WHERE id=?').get(id) as { plan: string };
  const sub = db.prepare("SELECT * FROM subscriptions WHERE business_id=? AND status='active' ORDER BY id DESC LIMIT 1").get(id);
  res.json({ plan: PLANS.find((p) => p.id === biz.plan) || PLANS[0], subscription: sub || null });
});
/** Upgrade/downgrade. Payment is a placeholder until Razorpay keys are wired:
    records the subscription as active; replace with a verified webhook later. */
plansRouter.post('/subscribe', requireAuth, requireRole('owner', 'admin'), (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const p = z.object({ plan: z.enum(['free', 'pro', 'business']) }).safeParse(req.body);
  if (!p.success) { res.status(400).json({ error: 'plan must be free, pro or business' }); return; }
  const plan = PLANS.find((x) => x.id === p.data.plan)!;
  const tx = db.transaction(() => {
    db.prepare("UPDATE subscriptions SET status='cancelled' WHERE business_id=? AND status='active'").run(id);
    db.prepare("INSERT INTO subscriptions (business_id,plan,amount,renews_at) VALUES (?,?,?,datetime('now','+30 days'))")
      .run(id, plan.id, plan.price_inr);
    db.prepare('UPDATE businesses SET plan=? WHERE id=?').run(plan.id, id);
  });
  tx();
  audit(req.user!.id, id, 'plan.subscribe', `${plan.id} ₹${plan.price_inr}`);
  res.json({ ok: true, plan, note: plan.price_inr
    ? 'Payment placeholder — wire Razorpay before charging real users.' : 'Free plan active.' });
});

/* ---- Ads: served only to Free-plan businesses ---- */
export const adsRouter = Router();
adsRouter.get('/', requireAuth, (req, res) => {
  const id = bizId(req, res); if (!id) return;
  const biz = db.prepare('SELECT plan FROM businesses WHERE id=?').get(id) as { plan: string };
  if (biz.plan !== 'free') { res.json({ ads: [], reason: 'Paid plan — no ads' }); return; }
  res.json({ ads: db.prepare('SELECT id,title,body,sponsor FROM ads WHERE active=1 ORDER BY id DESC LIMIT 5').all() });
});
