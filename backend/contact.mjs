const maxBytes = 16 * 1024;
const reply = (status, body, headers = {}) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store', ...headers },
});
const error = (status, code, headers) => reply(status, { error: code }, headers);

export async function handleContact(request, env) {
  if (request.method !== 'POST') return error(405, 'method_not_allowed', { Allow: 'POST' });
  if (request.headers.get('Origin') !== new URL(request.url).origin) return error(403, 'origin_not_allowed');
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return error(415, 'unsupported_media_type');
  if (Number(request.headers.get('Content-Length')) > maxBytes) return error(413, 'body_too_large');

  try {
    const { success } = await env.CONTACT_RATE_LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
    if (!success) return error(429, 'rate_limited', { 'Retry-After': '60' });
  } catch {
    return error(500, 'contact_write_failed');
  }

  let data;
  try {
    const reader = request.body?.getReader();
    const decoder = new TextDecoder('utf-8', { fatal: true });
    let text = '', bytes = 0;
    if (reader) {
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          bytes += value.byteLength;
          if (bytes > maxBytes) return error(413, 'body_too_large');
          text += decoder.decode(value, { stream: true });
        }
      } finally {
        await reader.cancel().catch(() => {});
        reader.releaseLock();
      }
    }
    data = JSON.parse(text + decoder.decode());
  } catch {
    return error(400, 'invalid_submission');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data) || Object.keys(data).length !== 2 || typeof data.email !== 'string' || typeof data.message !== 'string') return error(400, 'invalid_submission');
  const email = data.email.trim();
  const message = data.message.trim();
  if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(email) || !message || Array.from(message).length > 2000) return error(400, 'invalid_submission');
  try {
    const result = await env.DB.prepare('INSERT INTO shipsite_contact_messages (email, message) VALUES (?, ?)').bind(email, message).run();
    if (!result.success) return error(500, 'contact_write_failed');
    return reply(201, { ok: true });
  } catch {
    return error(500, 'contact_write_failed');
  }
}
