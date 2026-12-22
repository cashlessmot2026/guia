// Worker "livingsai-push": envía las notificaciones push del Panel Admin.
//
// POST /send   Authorization: Bearer <token de sesión del admin en Supabase>
//   body: { title, body, url, image, offset, limit, test }
//   - Comprueba con Supabase que la sesión es de un administrador (rpc is_admin).
//   - Lee un lote de suscripciones con esa misma sesión (RLS: solo admin).
//   - Borra las suscripciones que el navegador ya canceló (404/410).
//   Devuelve { sent, failed, removed, next } — "next" es el offset del siguiente
//   lote o null. El plan gratis de Workers permite 50 peticiones por llamada,
//   por eso se envía por lotes.
// GET /        { ok, publicKey } para comprobar que está en línea.
//
// Variables: SUPABASE_URL, SUPABASE_KEY (llave pública), VAPID_PUBLIC_KEY,
// VAPID_SUBJECT, ALLOWED_ORIGINS. Secreto: VAPID_PRIVATE_KEY.
import { sendPush } from './webpush.js';

const MAX_BATCH = 40;

function cors(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const ok = allowed.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : allowed[0] || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

const json = (data, status, headers) => new Response(JSON.stringify(data), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
const clip = (value, max) => (value == null ? '' : String(value).slice(0, max));

function supabase(env, token) {
  const base = env.SUPABASE_URL.replace(/\/$/, '');
  const headers = { apikey: env.SUPABASE_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  return {
    async rpc(name, args = {}) {
      const r = await fetch(`${base}/rest/v1/rpc/${name}`, { method: 'POST', headers, body: JSON.stringify(args) });
      if (!r.ok) throw new Error(`Supabase ${name}: ${r.status}`);
      return r.json();
    },
    async select(path) {
      const r = await fetch(`${base}/rest/v1/${path}`, { headers });
      if (!r.ok) throw new Error(`Supabase: ${r.status} ${await r.text()}`);
      return r.json();
    },
    async remove(path) {
      await fetch(`${base}/rest/v1/${path}`, { method: 'DELETE', headers });
    },
  };
}

async function handleSend(request, env, headers) {
  const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'Falta iniciar sesión' }, 401, headers);
  if (!env.VAPID_PRIVATE_KEY) return json({ error: 'Falta el secreto VAPID_PRIVATE_KEY en el Worker' }, 500, headers);
  const db = supabase(env, token);
  let isAdmin = false;
  try { isAdmin = (await db.rpc('is_admin')) === true; } catch { /* token vencido */ }
  if (!isAdmin) return json({ error: 'Solo los administradores pueden enviar notificaciones' }, 403, headers);

  const input = await request.json().catch(() => ({}));
  const title = clip(input.title, 80).trim();
  if (!title) return json({ error: 'El título es obligatorio' }, 400, headers);
  const payload = {
    title,
    body: clip(input.body, 300),
    url: clip(input.url, 300),
    image: clip(input.image, 600) || undefined,
    tag: clip(input.tag, 60) || `promo-${Date.now()}`,
  };
  const offset = Math.max(0, Number(input.offset) || 0);
  const limit = Math.min(MAX_BATCH, Math.max(1, Number(input.limit) || MAX_BATCH));

  let subs;
  if (input.test && typeof input.test === 'object') {
    if (!/^https:\/\//.test(input.test.endpoint || '')) return json({ error: 'Suscripción de prueba no válida' }, 400, headers);
    subs = [{ id: null, endpoint: input.test.endpoint, p256dh: input.test.p256dh, auth: input.test.auth }];
  }
  else subs = await db.select(`push_subscriptions?select=id,endpoint,p256dh,auth&order=created_at.asc,id.asc&offset=${offset}&limit=${limit}`);

  const vapid = { publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY, subject: env.VAPID_SUBJECT };
  const results = await Promise.allSettled(subs.map((s) => sendPush(s, payload, vapid)));
  let sent = 0;
  let failed = 0;
  const gone = [];
  results.forEach((r, i) => {
    const status = r.status === 'fulfilled' ? r.value : 0;
    if (status >= 200 && status < 300) sent += 1;
    else {
      failed += 1;
      if ((status === 404 || status === 410) && subs[i].id) gone.push(subs[i].id);
    }
  });
  if (gone.length) await db.remove(`push_subscriptions?id=in.(${gone.join(',')})`);
  const next = !input.test && subs.length === limit ? offset + limit - gone.length : null;
  return json({ sent, failed, removed: gone.length, next }, 200, headers);
}

export default {
  async fetch(request, env) {
    const headers = cors(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const { pathname } = new URL(request.url);
    try {
      if (request.method === 'GET' && (pathname === '/' || pathname === '/health')) return json({ ok: true, publicKey: env.VAPID_PUBLIC_KEY }, 200, headers);
      if (request.method === 'POST' && pathname === '/send') return await handleSend(request, env, headers);
      return json({ error: 'No encontrado' }, 404, headers);
    } catch (error) {
      return json({ error: error.message || 'Error interno' }, 500, headers);
    }
  },
};
