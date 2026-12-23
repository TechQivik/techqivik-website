export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const oneLine = (s, max) => String(s ?? '').replace(/[\r\n]+/g, ' ').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, max);
export const text = (s, max) => String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || ''));

/* Allows at most `max` actions per `seconds` for one visitor (kept in memory; one server process). */
const buckets = new Map();
export function rateLimit(req, bucket, max, seconds) {
  const key = `${bucket}:${req.ip}`;
  const t = Date.now();
  const hits = (buckets.get(key) || []).filter((x) => x > t - seconds * 1000);
  if (hits.length >= max) throw new HttpError(429, 'Too many requests. Please wait a few minutes and try again.');
  hits.push(t);
  buckets.set(key, hits);
}
setInterval(() => {
  const t = Date.now() - 3600 * 1000;
  for (const [k, v] of buckets) if (!v.some((x) => x > t)) buckets.delete(k);
}, 10 * 60 * 1000).unref();

/* Width and height from the first bytes of a PNG, JPEG, GIF, WebP or ICO file. */
export function imageInfo(b) {
  const hex = (i, n) => b.subarray(i, i + n).toString('hex');
  if (hex(0, 8) === '89504e470d0a1a0a') return { type: 'image/png', width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (b.subarray(0, 6).toString('latin1').startsWith('GIF8')) return { type: 'image/gif', width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
  if (b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') {
    const kind = b.subarray(12, 16).toString('latin1');
    if (kind === 'VP8X') return { type: 'image/webp', width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { type: 'image/webp', width: 1 + (v & 0x3fff), height: 1 + ((v >> 14) & 0x3fff) }; }
    if (kind === 'VP8 ') return { type: 'image/webp', width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    return { type: 'image/webp', width: 0, height: 0 };
  }
  if (hex(0, 4) === '00000100') return { type: 'image/x-icon', width: b[6] || 256, height: b[7] || 256 };
  if (hex(0, 3) === 'ffd8ff') {
    let i = 2;
    while (i < b.length - 9) {
      if (b[i] !== 0xff) { i += 1; continue; }
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { type: 'image/jpeg', width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      i += 2 + b.readUInt16BE(i + 2);
    }
    return { type: 'image/jpeg', width: 0, height: 0 };
  }
  return null;
}
