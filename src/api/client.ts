// INAI API client — talks to the INAI backend (../backend in this monorepo).
// Set EXPO_PUBLIC_API_URL in frontend/.env, e.g.
//   local Android emulator: http://10.0.2.2:4000
//   local iOS simulator:    http://localhost:4000
//   real phone (same Wi-Fi): http://<your-computer-LAN-IP>:4000
//   deployed:               https://your-backend.onrender.com
// If unset/unreachable, login falls back to demo mode (see LoginScreen).
import AsyncStorage from '@react-native-async-storage/async-storage';

const RAW =
  process.env.EXPO_PUBLIC_API_URL ||
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  '';
export const API_URL = RAW.replace(/\/+$/, '');
export const HAS_API = API_URL.length > 0 && !API_URL.includes('example.com');

const TOKEN_KEY = 'inai-auth-token';
export async function getToken(): Promise<string | null> {
  try { return await AsyncStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export async function setToken(t: string | null): Promise<void> {
  try {
    if (t) await AsyncStorage.setItem(TOKEN_KEY, t);
    else await AsyncStorage.removeItem(TOKEN_KEY);
  } catch { /* storage unavailable — session stays in memory */ }
}

export type ApiUser = {
  id: number; name: string; email: string;
  role: 'admin' | 'owner' | 'staff'; business_id: number | null;
};

async function request<T>(path: string, opts: RequestInit = {}): Promise<T> {
  if (!HAS_API) throw new Error('API_URL_NOT_SET');
  const token = await getToken();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...opts,
      signal: ctrl.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(opts.headers || {}),
      },
    });
    const data = (await res.json().catch(() => ({}))) as any;
    if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
    return data as T;
  } finally { clearTimeout(timer); }
}

export const api = {
  health: () => request<{ ok: boolean }>('/health'),
  login: (email: string, password: string) =>
    request<{ token: string; user: ApiUser }>('/api/auth/login', {
      method: 'POST', body: JSON.stringify({ email, password }),
    }),
  register: (payload: unknown) =>
    request<{ token: string; user: ApiUser }>('/api/auth/register', {
      method: 'POST', body: JSON.stringify(payload),
    }),
  me: () => request<{ user: ApiUser; business: unknown }>('/api/auth/me'),
  dashboard: () => request<Record<string, unknown>>('/api/business/dashboard'),
  passport: () => request<Record<string, unknown>>('/api/business/passport'),
  products: () => request<unknown[]>('/api/products'),
  bills: () => request<unknown[]>('/api/bills'),
  createBill: (payload: unknown) =>
    request<unknown>('/api/bills', { method: 'POST', body: JSON.stringify(payload) }),
  customers: () => request<unknown[]>('/api/customers'),
  network: () => request<unknown[]>('/api/network'),
  plans: () => request<unknown[]>('/api/plans'),
};
