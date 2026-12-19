// This site uses aggregate measurement: never persist identifiers or arbitrary props.
const routes = new Set(['/', '/about/', '/contact/', '/privacy/', '/terms/', '/cookies/']);
const events = new Set(['page_view', 'task_start', 'task_complete', 'task_error', 'export']);
const response = (status, body, headers = {}) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store', ...headers },
});

async function readEvent(request) {
  const limit = 4096;
  if (Number(request.headers.get('Content-Length')) > limit) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0, text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      size += value.byteLength;
      if (size > limit) return null;
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export async function handleEvents(request, env) {
  if (request.method !== 'POST') return response(405, { error: 'method_not_allowed' }, { Allow: 'POST' });
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return response(403, { error: 'origin_not_allowed' });
  if (request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1') return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return response(415, { error: 'unsupported_media_type' });

  const data = await readEvent(request).catch(() => null);
  if (!data || !events.has(data.name) || !routes.has(data.path)) return response(400, { error: 'invalid_event' });
  const input = data.props ?? {};
  if (typeof input !== 'object' || Array.isArray(input)) return response(400, { error: 'invalid_event' });
  const props = {};
  if (input.probe === 1 || request.headers.get('x-shipsite-probe') === '1' || request.headers.has('x-shipsite-qa-visit')) props.probe = 1;
  if (data.name === 'page_view' && input.entrance === true) {
    props.entrance = true;
    if (typeof input.referrer === 'string' && input.referrer.length <= 253 && /^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/i.test(input.referrer)) props.referrer = input.referrer.toLowerCase();
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
      const value = input[key];
      if (typeof value === 'string' && /^[a-z0-9][a-z0-9._-]{0,79}$/i.test(value)) props[key] = value.toLowerCase();
    }
  }
  if (data.name === 'task_start' && input.retry === true) props.retry = true;
  if (data.name === 'task_error' && typeof input.reason === 'string' && /^[a-z][a-z0-9_]{1,39}$/.test(input.reason)) props.reason = input.reason;
  if (data.name === 'export' && input.format === 'wav') props.format = 'wav';

  try {
    const key = request.headers.get('x-shipsite-qa-visit') || request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.EVENT_RATE_LIMITER.limit({ key });
    if (!success) return response(429, { error: 'rate_limited' }, { 'Retry-After': '60' });
    const now = Date.now();
    const id = 'evt_' + Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, '0')).join('');
    await env.DB.prepare('INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, NULL)')
      .bind(id, data.name, data.path, JSON.stringify(props), new Date(now).toISOString()).run();
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return response(503, { error: 'event_storage_unavailable' });
  }
}
