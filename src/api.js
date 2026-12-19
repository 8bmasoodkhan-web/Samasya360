// Talks to server.js. Admin token lives in sessionStorage; student identity in localStorage.
export const getUser = () => { try { return JSON.parse(localStorage.getItem('samasya_user')); } catch { return null; } };
export const setUser = u => localStorage.setItem('samasya_user', JSON.stringify(u));
export const getToken = () => sessionStorage.getItem('samasya_admin') || '';
export const setToken = t => (t ? sessionStorage.setItem('samasya_admin', t) : sessionStorage.removeItem('samasya_admin'));

async function call(url, opts = {}) {
  const u = getUser();
  const r = await fetch(url, {
    ...opts,
    headers: { 'Content-Type': 'application/json', 'x-user-id': u?.id || '', 'x-admin-token': getToken(), ...(opts.headers || {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Something went wrong');
  return d;
}
export const api = {
  info: () => call('/api/info'),
  list: () => call('/api/complaints'),
  analyze: (text, image) => call('/api/analyze', { method: 'POST', body: { text, image } }),
  create: body => call('/api/complaints', { method: 'POST', body }),
  metoo: (id, body) => call(`/api/complaints/${id}/metoo`, { method: 'POST', body }),
  comment: (id, body) => call(`/api/complaints/${id}/comments`, { method: 'POST', body }),
  verify: (id, body) => call(`/api/complaints/${id}/verify`, { method: 'POST', body }),
  update: (id, body) => call(`/api/complaints/${id}`, { method: 'PATCH', body }),
  login: password => call('/api/admin/login', { method: 'POST', body: { password } }),
  reset: () => call('/api/admin/reset', { method: 'POST' }),
};

// Shrinks a chosen photo before upload so phones do not send 8 MB images.
export function shrinkImage(file, max = 1000, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Could not read that image'));
    img.src = url;
  });
}
