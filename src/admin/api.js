/* Calls /api/admin. Errors carry the server's message and the HTTP status. */
export class AdminError extends Error {}

async function call(method, path, body) {
  const opts = { method, credentials: 'same-origin', headers: {} };
  if (body instanceof FormData) opts.body = body;
  else if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  let res;
  try { res = await fetch(`/api/admin${path}`, opts); } catch { throw Object.assign(new AdminError('No connection to the server. Check your internet and try again.'), { status: 0 }); }
  const data = await res.json().catch(() => null);
  if (!data) throw Object.assign(new AdminError('The server is not running here. The admin panel works on the live website, or with npm run dev:server.'), { status: res.status });
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event('tq-signed-out'));
    throw Object.assign(new AdminError(data.error || 'Something went wrong.'), { status: res.status });
  }
  return data;
}

export const get = (p) => call('GET', p);
export const post = (p, b = {}) => call('POST', p, b);
export const put = (p, b) => call('PUT', p, b);
export const patch = (p, b) => call('PATCH', p, b);
export const del = (p) => call('DELETE', p);
export const upload = (file) => { const f = new FormData(); f.append('file', file); return call('POST', '/media', f); };
