# INAI Backend

Real server for INAI — the AI-based enterprise network for small businesses
(owner · staff · customer · supplier · bank). Node.js + Express + TypeScript,
SQLite database, JWT login, bcrypt password hashing, role access
(**admin** = Krish, sole authority · **owner** · **staff**).

## Run locally (2 minutes)

```bash
npm install
cp .env.example .env        # set JWT_SECRET + ADMIN_EMAIL/PASSWORD
npm run seed                # admin + demo shop (Murugan Stores)
npm run dev                 # http://localhost:4000  ·  GET /health
```

Demo logins (change before real users): `owner@inai.demo / owner1234`,
`staff@inai.demo / staff1234`, admin from your `.env`.

## API

All `/api/*` except register/login/plans need header `Authorization: Bearer <token>`.

| Area | Endpoints |
|---|---|
| Health | `GET /health` |
| Auth | `POST /api/auth/register` (owner + business), `POST /api/auth/login`, `GET /api/auth/me` |
| Business | `GET/PUT /api/business/me`, `GET /api/business/dashboard`, `GET /api/business/passport` (trust score) |
| Products/stock | `GET/POST /api/products`, `PUT/DELETE /api/products/:id`, `POST /api/products/:id/stock {delta}` |
| Bills | `GET/POST /api/bills` — auto stock decrement, profit, khata on credit, loyalty points |
| Customers/khata | `GET/POST /api/customers`, `GET/POST /api/customers/:id/khata`, `DELETE /api/customers/:id` |
| Staff | `GET/POST /api/staff`, `PATCH /api/staff/:id/active` (owner only) |
| Suppliers | `GET/POST /api/suppliers`, `POST /api/suppliers/:id/pay` |
| Network | `GET /api/network`, `GET /api/network/discover`, `POST /api/network/connect` |
| Plans | `GET /api/plans` (Free / Pro ₹149 / Business ₹399), `GET /api/plans/current`, `POST /api/plans/subscribe` |
| Ads | `GET /api/ads` (Free plan only; paid plans get none) |
| Admin (Krish) | `GET /api/admin/stats`, `/businesses`, `/users`, `PATCH /api/admin/users/:id/active`, `POST /api/admin/ads` |
| Audit | `GET /api/audit` (owner: own business · admin: all) |

Security built in: helmet headers, CORS allowlist (`CORS_ORIGINS`),
rate limiting (stricter on auth), bcrypt(12), JWT expiry, input validation (zod),
every query scoped to the caller's business.

## Deploy (free tier)

**Render:** New → Web Service → connect repo (or upload) → Build `npm install && npm run build`,
Start `npm start`. Add env vars from `.env.example` (`JWT_SECRET` required in production).
Note: free Render disk is ephemeral — SQLite resets on redeploy; add a Render
persistent disk (paid) or move `DATABASE_PATH` to it, or migrate to Postgres for launch.

**Railway:** New Project → Deploy from repo → same build/start commands,
add a Volume mounted at `/data` and set `DATABASE_PATH=/data/inai.db`.

After first deploy, run the seed once (Render Shell / Railway CLI): `npm run seed`.

## Connect the app

In the Expo app set `API_URL` to your deployed URL (e.g. `https://inai-backend.onrender.com`),
store the login token in AsyncStorage, send it as `Authorization: Bearer <token>`.

## Not wired yet (placeholders in `.env.example`)

Razorpay payments (plan subscribe currently records without charging —
add order + webhook verification before taking money), AdMob (ads are served
from the `ads` table for now), OTP/SMS login, push notifications.
