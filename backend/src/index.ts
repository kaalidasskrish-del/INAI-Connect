import 'dotenv/config';
import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { initDb } from './db';
import { adsRouter, plansRouter } from './routes/plans';
import { adminRouter, auditRouter } from './routes/admin';
import { authRouter } from './routes/auth';
import { billsRouter } from './routes/bills';
import { businessRouter } from './routes/business';
import { customersRouter } from './routes/customers';
import { networkRouter, staffRouter, suppliersRouter } from './routes/people';
import { productsRouter } from './routes/products';

initDb();
const app = express();
app.set('trust proxy', 1);
app.use(helmet());
const origins = (process.env.CORS_ORIGINS || '*').split(',').map((s) => s.trim());
app.use(cors({ origin: origins.includes('*') ? true : origins }));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 600, standardHeaders: true, legacyHeaders: false }));
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false });

app.get('/health', (_req, res) => res.json({ ok: true, service: 'inai-backend', time: new Date().toISOString() }));
app.get('/', (_req, res) => res.json({ name: 'INAI Backend', version: '1.0.0', health: '/health', api: '/api' }));
app.use('/api/auth', authLimit, authRouter);
app.use('/api/business', businessRouter);
app.use('/api/products', productsRouter);
app.use('/api/bills', billsRouter);
app.use('/api/customers', customersRouter);
app.use('/api/staff', staffRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/network', networkRouter);
app.use('/api/plans', plansRouter);
app.use('/api/ads', adsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/audit', auditRouter);
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err); res.status(500).json({ error: 'Internal server error' });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`INAI backend listening on :${port}`));
export default app;
