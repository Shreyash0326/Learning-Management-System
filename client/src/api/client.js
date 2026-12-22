const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
let accessToken = null;
export const setAccessToken = token => { accessToken = token; };

async function request(path, options = {}, retried = false) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}), ...options.headers }
  });
  if (response.status === 401 && !retried && path !== '/auth/login' && path !== '/auth/signup' && path !== '/auth/refresh') {
    const refreshed = await fetch(`${baseUrl}/auth/refresh`, { method: 'POST', credentials: 'include' });
    if (refreshed.ok) { const body = await refreshed.json(); setAccessToken(body.data.accessToken); return request(path, options, true); }
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error?.message || 'Request failed');
  return body.data;
}
export const api = {
  get: path => request(path),
  post: (path, data) => request(path, { method: 'POST', body: JSON.stringify(data) })
};
