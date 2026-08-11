// SwiftIQ — API service layer
// All backend communication goes through this module.

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  health:   ()       => request('/health'),
  metadata: ()       => request('/metadata'),
  analytics:()       => request('/analytics'),
  predict:  (body)   => request('/predict',  { method: 'POST', body: JSON.stringify(body) }),
  optimize: (body)   => request('/optimize', { method: 'POST', body: JSON.stringify(body) }),
};
