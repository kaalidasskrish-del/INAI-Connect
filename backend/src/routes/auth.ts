import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { audit, db } from '../db';
import { AuthUser, publicUser, requireAuth, signToken } from '../auth';

export const authRouter = Router();
const registerSchema = z.object({
  name: z.string().min(2), email: z.string().email(), phone: z.string().optional(),
  password: z.string().min(8),
  business: z.object({ name: z.string().min(2), category: z.string().optional(),
    city: z.string().optional(), area: z.string().optional(), since_year: z.number().int().optional() }),
});
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });

authRouter.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.issues[0].message }); return; }
  const d = parsed.data;
  if (db.prepare('SELECT id FROM users WHERE email=?').get(d.email.toLowerCase())) {
    res.status(409).json({ error: 'Email already registered' }); return;
  }
  const hash = await bcrypt.hash(d.password, 12);
  const create = db.transaction(() => {
    const biz = db.prepare('INSERT INTO businesses (name,owner_name,category,city,area,phone,since_year) VALUES (?,?,?,?,?,?,?)')
      .run(d.business.name, d.name, d.business.category || 'General store', d.business.city || null,
        d.business.area || null, d.phone || null, d.business.since_year || null);
    const user = db.prepare('INSERT INTO users (name,email,phone,password_hash,role,business_id) VALUES (?,?,?,?,?,?)')
      .run(d.name, d.email.toLowerCase(), d.phone || null, hash, 'owner', biz.lastInsertRowid);
    return { userId: Number(user.lastInsertRowid), businessId: Number(biz.lastInsertRowid) };
  });
  const { userId, businessId } = create();
  const user = db.prepare('SELECT id,name,email,role,business_id FROM users WHERE id=?').get(userId) as AuthUser;
  audit(userId, businessId, 'auth.register', d.business.name);
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'Email and password required' }); return; }
  const row = db.prepare('SELECT * FROM users WHERE email=? AND active=1')
    .get(parsed.data.email.toLowerCase()) as (AuthUser & { password_hash: string }) | undefined;
  if (!row || !(await bcrypt.compare(parsed.data.password, row.password_hash))) {
    res.status(401).json({ error: 'Invalid email or password' }); return;
  }
  audit(row.id, row.business_id, 'auth.login');
  res.json({ token: signToken(row), user: publicUser(row) });
});

authRouter.get('/me', requireAuth, (req, res) => {
  const business = req.user!.business_id
    ? db.prepare('SELECT * FROM businesses WHERE id=?').get(req.user!.business_id) : null;
  res.json({ user: publicUser(req.user!), business });
});
