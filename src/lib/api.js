/* Calls the Node.js API on the same site (server/routes). */
export class ApiError extends Error {}

export async function api(path, action, body) {
  let res;
  try {
    res = await fetch(`/api/${path}${action ? `/${action}` : ''}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...(body || {}), page: body?.page ?? window.location.pathname }),
    });
  } catch {
    throw Object.assign(new ApiError('No connection'), { offline: true });
  }
  const data = await res.json().catch(() => null);
  // No JSON at all means the API is not running here (preview file, or `npm run dev` without the server).
  if (!data) throw Object.assign(new ApiError('The server is not available'), { offline: true, status: res.status });
  if (!res.ok || data.error) throw Object.assign(new ApiError(data.error || 'Request failed'), { status: res.status });
  return data;
}
