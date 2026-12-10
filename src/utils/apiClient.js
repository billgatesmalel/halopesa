// Centralized API client for Biashara Loans & HaloPesa
// In local dev, VITE_API_URL is empty and Vite proxies /api -> http://localhost:4000
// In production, set VITE_API_URL to your Render service URL (e.g. https://biashara-loans-api.onrender.com)

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function apiUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export async function apiRequest(path, options = {}) {
  const res = await fetch(apiUrl(path), {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}
