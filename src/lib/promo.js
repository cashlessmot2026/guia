// Reglas de marketing sin dependencias (se prueban en tests/marketing.test.js).
import { distanceKm } from './geo.js';

const inWindow = (item, now) => {
  const t = now.getTime();
  if (item.startsAt && new Date(item.startsAt).getTime() > t) return false;
  if (item.endsAt && new Date(item.endsAt).getTime() < t) return false;
  return true;
};

export const byOrder = (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0);

// Banner de pantalla completa que toca mostrar al abrir la app: el primero
// activo, dentro de sus fechas y que este navegador no haya visto ya el
// número máximo de veces (maxViews null = siempre).
export function pickPromoScreen(screens, views = {}, now = new Date()) {
  return (screens || [])
    .filter((s) => s.active && s.image && inWindow(s, now))
    .filter((s) => s.maxViews == null || (views[s.id] || 0) < s.maxViews)
    .sort(byOrder)[0] || null;
}

// Promociones visibles para el turista (activas, en fecha y con su negocio publicado).
export function visiblePromotions(promotions, businesses, now = new Date()) {
  const live = new Set((businesses || []).filter((b) => b.active).map((b) => b.id));
  return (promotions || [])
    .filter((p) => p.active && inWindow(p, now) && (!p.businessId || live.has(p.businessId)))
    .sort(byOrder);
}

// Geocercas: devuelve la más cercana en la que está el turista y que no avisó
// dentro de su tiempo de espera (cooldownHours). `hits` = { id: fecha ISO }.
export function geofenceToAlert(pos, fences, hits = {}, now = new Date()) {
  if (!pos || pos.lat == null) return null;
  let best = null;
  (fences || []).forEach((f) => {
    if (!f.active || f.lat == null || f.lng == null) return;
    const meters = distanceKm(pos, f) * 1000;
    // Con GPS impreciso (más de 2 veces el radio) no se avisa: evita falsos avisos.
    if (meters > f.radiusM || (pos.accuracy && pos.accuracy > Math.max(150, f.radiusM * 2))) return;
    const last = hits[f.id] ? new Date(hits[f.id]).getTime() : 0;
    if (now.getTime() - last < (f.cooldownHours || 24) * 3600000) return;
    if (!best || meters < best.meters) best = { fence: f, meters };
  });
  return best?.fence || null;
}

// "negocio/abc" → ruta interna; "https://…" → enlace externo.
export function isExternal(link) {
  return /^https?:\/\//i.test(String(link || ''));
}
