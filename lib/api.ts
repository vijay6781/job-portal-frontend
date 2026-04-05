import Cookies from 'js-cookie';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export function getToken(): string | null {
  return Cookies.get('jb_token') || null;
}

export function setToken(token: string) {
  Cookies.set('jb_token', token, { expires: 7, sameSite: 'strict' });
}

export function clearToken() {
  Cookies.remove('jb_token');
}

interface FetchOptions extends RequestInit {
  auth?: boolean;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const { auth = true, ...rest } = options;
  const token = auth ? getToken() : null;

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...rest.headers,
    },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `Request failed: ${res.status}`);
  return data as T;
}

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<{ token: string; user: { id: string; name: string; email: string } }>(
      '/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }), auth: false }
    ),
  register: (name: string, email: string, password: string) =>
    apiFetch<{ token: string; user: { id: string; name: string; email: string } }>(
      '/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }), auth: false }
    ),
  me: () => apiFetch<{ success: boolean; user: any }>('/api/auth/me'),
};

// ─── Jobs ──────────────────────────────────────────────────────────────────────
export const jobsApi = {
  getMatched: (page = 1, limit = 15, minScore = 50) =>
    apiFetch<any>(`/api/jobs?page=${page}&limit=${limit}&min_score=${minScore}`),
  search: (q: string, location: string, employmentType?: string) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (location) params.set('location', location);
    if (employmentType) params.set('employment_type', employmentType);
    return apiFetch<any>(`/api/jobs/search?${params}`);
  },
  getById: (id: string) => apiFetch<any>(`/api/jobs/${id}`),
  getSaved: () => apiFetch<any>('/api/jobs/saved/list'),
  save: (id: string) => apiFetch<any>(`/api/jobs/${id}/save`, { method: 'POST' }),
  apply: (id: string) => apiFetch<any>(`/api/jobs/${id}/apply`, { method: 'POST' }),
};

// ─── Profile ───────────────────────────────────────────────────────────────────
export const profileApi = {
  get: () => apiFetch<any>('/api/profile'),
  update: (data: Partial<any>) =>
    apiFetch<any>('/api/profile', { method: 'PUT', body: JSON.stringify(data) }),
};

// ─── Admin ─────────────────────────────────────────────────────────────────────
export const adminApi = {
  stats: () => apiFetch<any>('/api/admin/stats', {
    headers: { 'x-admin-key': process.env.NEXT_PUBLIC_ADMIN_KEY || 'admin123' }
  }),
  triggerScrape: (source = 'all') =>
    apiFetch<any>('/api/admin/scrape', {
      method: 'POST',
      body: JSON.stringify({ source }),
      headers: { 'x-admin-key': process.env.NEXT_PUBLIC_ADMIN_KEY || 'admin123' }
    }),
  triggerMatch: () =>
    apiFetch<any>('/api/admin/match', {
      method: 'POST',
      body: JSON.stringify({}),
      headers: { 'x-admin-key': process.env.NEXT_PUBLIC_ADMIN_KEY || 'admin123' }
    }),
};

// ─── SWR fetcher ──────────────────────────────────────────────────────────────
export const fetcher = (url: string) => apiFetch(url);
