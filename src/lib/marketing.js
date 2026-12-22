// Marketing: banners de pantalla completa, promociones de aliados, geocercas y
// notificaciones push (tablas de supabase/marketing.sql + Worker de Cloudflare).
import { supabase } from './supabase.js';
import { PUSH_WORKER_URL, VAPID_PUBLIC_KEY } from '../config.js';
import { visitorId } from './analytics.js';

const num = (value) => (value == null || value === '' ? null : Number(value));
const text = (value) => (value == null ? '' : String(value).trim());
const orNull = (value) => text(value) || null;
const isoOrNull = (value) => (value ? new Date(value).toISOString() : null);

// ---------- Mapas fila ↔ objeto ----------
const mapScreen = (r) => ({
  id: r.id, title: r.title, image: r.image_url, imageWide: r.image_wide || '', link: r.link || '', ctaLabel: r.cta_label || '',
  seconds: r.seconds, maxViews: r.max_views, allowSkip: r.allow_skip, startsAt: r.starts_at, endsAt: r.ends_at, active: r.active, sortOrder: r.sort_order,
});
const screenRow = (s) => ({
  title: text(s.title), image_url: text(s.image), image_wide: orNull(s.imageWide), link: orNull(s.link), cta_label: orNull(s.ctaLabel),
  seconds: Math.min(60, Math.max(2, Number(s.seconds) || 5)), max_views: s.maxViews === '' || s.maxViews == null ? null : Math.min(50, Math.max(1, Number(s.maxViews))),
  allow_skip: !!s.allowSkip, starts_at: isoOrNull(s.startsAt), ends_at: isoOrNull(s.endsAt), active: !!s.active, sort_order: Number(s.sortOrder) || 0,
});
const mapPromotion = (r) => ({
  id: r.id, businessId: r.business_id, kind: r.kind, title: r.title, subtitle: r.subtitle || '', description: r.description || '', image: r.image_url || '',
  price: r.price_text || '', link: r.link || '', startsAt: r.starts_at, endsAt: r.ends_at, active: r.active, sortOrder: r.sort_order, i18n: r.i18n || {},
});
const promotionRow = (p) => ({
  business_id: p.businessId || null, kind: ['tour', 'itinerario', 'oferta'].includes(p.kind) ? p.kind : 'tour', title: text(p.title), subtitle: orNull(p.subtitle),
  description: orNull(p.description), image_url: orNull(p.image), price_text: orNull(p.price), link: orNull(p.link), starts_at: isoOrNull(p.startsAt),
  ends_at: isoOrNull(p.endsAt), active: !!p.active, sort_order: Number(p.sortOrder) || 0, i18n: p.i18n || {},
});
const mapFence = (r) => ({
  id: r.id, businessId: r.business_id, lat: num(r.lat), lng: num(r.lng), radiusM: r.radius_m, title: r.title, body: r.body || '', link: r.link || '',
  cooldownHours: r.cooldown_hours, active: r.active,
});
const fenceRow = (f) => ({
  business_id: f.businessId || null, lat: num(f.lat), lng: num(f.lng), radius_m: Math.min(5000, Math.max(30, Number(f.radiusM) || 150)), title: text(f.title),
  body: orNull(f.body), link: orNull(f.link), cooldown_hours: Math.min(720, Math.max(1, Number(f.cooldownHours) || 24)), active: !!f.active,
});

export const EMPTY_MARKETING = { promoScreens: [], promotions: [], geofences: [], marketingSource: 'local' };

// Si aún no se ejecutó supabase/marketing.sql, la app sigue funcionando sin marketing.
export async function fetchMarketing() {
  const results = await Promise.all([
    supabase.from('promo_screens').select('*').order('sort_order'),
    supabase.from('promotions').select('*').order('sort_order'),
    supabase.from('geofences').select('*'),
  ]);
  const failed = results.find((r) => r.error);
  if (failed) {
    console.warn('[Supabase] marketing no disponible:', failed.error.message);
    return EMPTY_MARKETING;
  }
  const [screens, promos, fences] = results.map((r) => r.data || []);
  return { promoScreens: screens.map(mapScreen), promotions: promos.map(mapPromotion), geofences: fences.map(mapFence), marketingSource: 'supabase' };
}

async function save(table, row, id) {
  const query = id ? supabase.from(table).update(row).eq('id', id).select() : supabase.from(table).insert(row).select();
  const { data, error } = await query;
  if (error) throw error;
  if (!data?.length) throw new Error('No se guardó: revisa que tu usuario sea administrador.');
  return data[0];
}

export async function savePromoScreen(s) {
  const row = screenRow(s);
  if (!row.title) throw new Error('Ponle un nombre al banner');
  if (!row.image_url) throw new Error('Sube la imagen del banner');
  return mapScreen(await save('promo_screens', row, s.id));
}

export async function savePromotion(p) {
  const row = promotionRow(p);
  if (!row.title) throw new Error('El título es obligatorio');
  return mapPromotion(await save('promotions', row, p.id));
}

export async function saveGeofence(f) {
  const row = fenceRow(f);
  if (!row.title) throw new Error('Escribe el título del aviso');
  if (row.lat == null || row.lng == null || Number.isNaN(row.lat) || Number.isNaN(row.lng)) throw new Error('Ubica la geocerca en el mapa');
  return mapFence(await save('geofences', row, f.id));
}

export async function fetchMarketingStats(days = 30) {
  const { data, error } = await supabase.rpc('marketing_stats', { p_days: days });
  if (error) throw error;
  return data;
}

export async function fetchCampaigns() {
  const { data, error } = await supabase.from('push_campaigns').select('*').order('created_at', { ascending: false }).limit(50);
  if (error) throw error;
  return data || [];
}

// ---------- Notificaciones push (turista) ----------
function keyBytes(b64) {
  const s = b64.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(s + '='.repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export const pushSupported = () => typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
export const notifPermission = () => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);

async function swRegistration() {
  if (!('serviceWorker' in navigator)) return null;
  const existing = await navigator.serviceWorker.getRegistration();
  if (existing) return navigator.serviceWorker.ready;
  if (import.meta.env.DEV) await navigator.serviceWorker.register('./sw.js');
  return navigator.serviceWorker.ready;
}

export async function currentPushSubscription() {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return reg ? reg.pushManager.getSubscription() : null;
}

// Pide permiso, suscribe este navegador y lo guarda en Supabase.
export async function enablePush(lang) {
  if (!pushSupported()) throw new Error('unsupported');
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('denied');
  const reg = await swRegistration();
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) });
  const json = sub.toJSON();
  const { error } = await supabase.rpc('save_push_subscription', {
    p: { endpoint: json.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth, visitor_id: visitorId(), lang },
  });
  if (error) throw error;
  return sub;
}

export async function disablePush() {
  const sub = await currentPushSubscription();
  if (!sub) return;
  await supabase.rpc('remove_push_subscription', { p_endpoint: sub.endpoint }).then(() => {}, () => {});
  await sub.unsubscribe();
}

// Aviso local (geocercas): sale en la barra de notificaciones del teléfono.
export async function showLocalNotification(title, { body, url, tag } = {}) {
  if (notifPermission() !== 'granted') return false;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    const options = { body, tag, icon: './icon-192.png', badge: './favicon.png', data: { url }, vibrate: [120, 60, 120] };
    if (reg) await reg.showNotification(title, options);
    else new Notification(title, options); // eslint-disable-line no-new
    return true;
  } catch { return false; }
}

// ---------- Envío de campañas (admin) ----------
async function callWorker(body) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Tu sesión venció: vuelve a iniciar sesión');
  const response = await fetch(`${PUSH_WORKER_URL.replace(/\/$/, '')}/send`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `El servicio de envío respondió ${response.status}`);
  return result;
}

// Envía a todos los suscritos por lotes; onProgress({ sent, failed, removed }).
export async function sendCampaign(message, onProgress) {
  const totals = { sent: 0, failed: 0, removed: 0 };
  let offset = 0;
  for (let round = 0; round < 500 && offset != null; round += 1) {
    const r = await callWorker({ ...message, tag: message.tag || `promo-${Date.now()}`, offset });
    totals.sent += r.sent; totals.failed += r.failed; totals.removed += r.removed;
    onProgress?.({ ...totals });
    offset = r.next;
  }
  await supabase.from('push_campaigns').insert({
    title: message.title, body: message.body || null, link: message.url || null, image_url: message.image || null, sent: totals.sent, failed: totals.failed,
  }).then(() => {}, () => {});
  return totals;
}

// Prueba: envía solo a este navegador (el del admin).
export async function sendTestPush(message, lang) {
  const sub = (await currentPushSubscription()) || (await enablePush(lang));
  const json = sub.toJSON();
  return callWorker({ ...message, test: { endpoint: json.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth } });
}
