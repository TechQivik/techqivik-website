/* Calls the PHP scripts in public/api on the live site. */
export class ApiError extends Error {}

export async function api(script, action, body) {
  let res;
  try {
    res = await fetch(`/api/${script}.php${action ? `?action=${action}` : ''}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    });
  } catch {
    throw Object.assign(new ApiError('No connection'), { offline: true });
  }
  const data = await res.json().catch(() => null);
  // No JSON at all means the PHP scripts are not running here (preview file or `npm run dev`).
  if (!data) throw Object.assign(new ApiError('The server is not available'), { offline: true, status: res.status });
  if (!res.ok || data.error) throw Object.assign(new ApiError(data.error || 'Request failed'), { status: res.status });
  return data;
}
