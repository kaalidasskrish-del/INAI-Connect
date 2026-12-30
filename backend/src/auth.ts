import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from './db';

export type Role = 'admin' | 'owner' | 'staff';
export interface AuthUser { id: number; name: string; email: string; role: Role; business_id: number | null; }
declare global { namespace Express { interface Request { user?: AuthUser; } } }

const secret = (): string => {
  const s = process.env.JWT_SECRET;
  if (!s || s.startsWith('change-me')) {
    if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET must be set in production');
    return 'dev-only-insecure-secret';
  }
  return s;
};

export function signToken(user: AuthUser): string {
  return jwt.sign({ sub: user.id, role: user.role, business_id: user.business_id }, secret(),
    { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'] });
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) { res.status(401).json({ error: 'Missing Bearer token' }); return; }
  try {
    const payload = jwt.verify(header.slice(7), secret()) as unknown as { sub: number };
    const user = db.prepare('SELECT id,name,email,role,business_id FROM users WHERE id=? AND active=1')
      .get(payload.sub) as AuthUser | undefined;
    if (!user) { res.status(401).json({ error: 'User not found or disabled' }); return; }
    req.user = user; next();
  } catch { res.status(401).json({ error: 'Invalid or expired token' }); }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: `Requires role: ${roles.join(' or ')}` }); return;
    }
    next();
  };
}

/** Business id for the caller; admin may pass ?business_id= to inspect one. */
export function bizId(req: Request, res: Response): number | null {
  const id = req.user?.role === 'admin' && req.query.business_id
    ? Number(req.query.business_id) : req.user?.business_id;
  if (!id) { res.status(400).json({ error: 'No business linked to this account' }); return null; }
  return id;
}

export const publicUser = (u: AuthUser) => ({ id: u.id, name: u.name, email: u.email, role: u.role, business_id: u.business_id });
