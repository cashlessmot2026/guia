// Planificador por días: arma un itinerario con los puntos del mapa
// "¿Necesitas un descanso?" (catalog.restPoints). Todo es cálculo puro, sin
// red ni React, para que funcione sin conexión y se pueda probar con `npm test`.
import { distanceKm } from './geo.js';

export const MAX_DAYS = 15;
export const MAX_PEOPLE = 30;
// Visitas por día según el ritmo (las comidas van aparte).
export const PACES = { suave: 2, normal: 4, intenso: 6 };
// Hasta cuánto cuesta un plato por persona en cada presupuesto (COP).
export const BUDGETS = { economico: 60000, medio: 120000, alto: Infinity };

// Qué papel cumple cada categoría en el día. Las categorías nuevas que cree el
// admin cuentan como visitas.
const ROLES = {
  desayunos: 'breakfast', restaurantes: 'meal', 'restaurantes-sur': 'meal', 'comida-local': 'meal', 'street-food': 'meal',
  bares: 'bar', 'beach-clubs': 'beach', gasolineras: 'service', parqueadero: 'service',
};
export const roleOf = (point) => ROLES[point?.categoryId] || 'visit';
export const isPlannable = (categoryId) => ROLES[categoryId] !== 'service';

const MINUTES = { breakfast: 45, visit: 60, beach: 120, meal: 75, bar: 90, service: 10 };
const CENTER = { lat: 12.583, lng: -81.694 }; // zona centro, donde está la mayoría de hoteles
const MIDDLE = { lat: 12.535, lng: -81.717 }; // mitad de la isla, para ordenar la vuelta

const fold = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// "3. Museo Cueva de Morgan" → "Museo Cueva de Morgan" (el número es del recorrido en buggy).
export const placeName = (point) => String(point?.name || '').replace(/^\d+\.\s*/, '');
export const isClosed = (point) => fold(point.note).includes('cerrado');
const ratingOf = (point) => Number((String(point.note || '').match(/★\s*(\d(?:[.,]\d)?)/)?.[1] || '4').replace(',', '.'));

// ---------- Precios ----------
// "$40.000-60.000", "$60-120 k" o "$1-20.000" → { min, max } en pesos.
export function priceFromNote(note) {
  const m = String(note || '').match(/\$\s*([\d.]+)\s*-\s*([\d.]+)\s*(k\b)?/i);
  if (!m) return null;
  const factor = m[3] ? 1000 : 1;
  const min = Number(m[1].replace(/\./g, '')) * factor;
  const max = Number(m[2].replace(/\./g, '')) * factor;
  if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) return null;
  return { min: min < 1000 ? 0 : min, max };
}

// Precio aproximado por persona: el que puso el admin; si no, el rango que ya
// trae la nota del punto (Google Maps); si no hay ninguno, null ("por confirmar").
export function priceOf(point, saved) {
  const own = saved?.[point.id];
  if (own && Number.isFinite(own.min) && Number.isFinite(own.max)) return { min: own.min, max: own.max };
  return priceFromNote(point.note);
}

export function activeExtras(extras) {
  return (Array.isArray(extras) ? extras : []).filter((x) => x && x.name && Number(x.amount) > 0);
}

// Total del plan. Cada punto cuesta por persona; cada gasto general se cobra
// por día o una vez, por persona o por grupo.
export function planCost(days, { people = 1, byId, prices, extras }) {
  const perDay = days.map((stops) => {
    const cost = { min: 0, max: 0, unknown: 0 };
    stops.forEach((id) => {
      const point = byId[id];
      if (!point) return;
      const price = priceOf(point, prices);
      if (!price) { if (roleOf(point) !== 'service') cost.unknown += 1; return; }
      cost.min += price.min * people;
      cost.max += price.max * people;
    });
    return cost;
  });
  const extraRows = activeExtras(extras).map((x) => ({
    ...x, total: Number(x.amount) * (x.per === 'viaje' ? 1 : days.length) * (x.scope === 'grupo' ? 1 : people),
  }));
  const extraTotal = extraRows.reduce((sum, x) => sum + x.total, 0);
  const add = (key) => perDay.reduce((sum, d) => sum + d[key], 0);
  return { perDay, extras: extraRows, extraTotal, min: add('min') + extraTotal, max: add('max') + extraTotal, unknown: add('unknown') };
}

export function formatCop(value) {
  return `$${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}
export function formatRange({ min, max }) {
  return min === max ? formatCop(min) : `${formatCop(min)} – ${formatCop(max)}`;
}

// ---------- Sugerencia ----------
// Posición en la vuelta a la isla: arranca en el norte y sigue por la costa
// oeste, el sur y el este, como el recorrido en buggy.
const loopAngle = (p) => {
  const angle = Math.atan2(MIDDLE.lng - p.lng, p.lat - MIDDLE.lat);
  return angle < -0.45 ? angle + Math.PI * 2 : angle;
};

// Elige `count` elementos repartidos a lo largo de la lista.
function spread(list, count, shift = 0) {
  if (count >= list.length) return [...list];
  const step = list.length / count;
  const offset = (step / 2 + shift) % step;
  return Array.from({ length: count }, (_, i) => list[Math.min(list.length - 1, Math.floor(i * step + offset))]);
}

function chunk(list, parts) {
  const out = [];
  for (let i = 0; i < parts; i += 1) out.push(list.slice(Math.round((i * list.length) / parts), Math.round(((i + 1) * list.length) / parts)));
  return out;
}

const centroid = (list) => (list.length
  ? { lat: list.reduce((s, p) => s + p.lat, 0) / list.length, lng: list.reduce((s, p) => s + p.lng, 0) / list.length }
  : CENTER);

/**
 * Sugiere el itinerario. Devuelve una lista de días; cada día es una lista de ids en orden.
 * - points: puntos activos del mapa
 * - days, pace ('suave' | 'normal' | 'intenso'), budget ('economico' | 'medio' | 'alto')
 * - categories: ids de categorías que quiere el cliente (vacío = todas)
 * - must: ids que el cliente no se quiere perder (siempre se incluyen)
 * - variant: 0, 1, 2… para pedir otra sugerencia con los mismos datos
 */
export function suggestPlan(points, { days = 3, pace = 'normal', budget = 'medio', categories = [], must = [], prices = {}, variant = 0 } = {}) {
  const total = Math.max(1, Math.min(MAX_DAYS, Math.round(days) || 1));
  const wanted = new Set(must);
  const seenNames = new Set();
  const pool = points.filter((p) => {
    if (p.active === false || p.lat == null || p.lng == null) return false;
    if (wanted.has(p.id)) return true;
    if (isClosed(p) || roleOf(p) === 'service') return false;
    if (categories.length && !categories.includes(p.categoryId)) return false;
    return true;
  }).filter((p) => {
    // Un mismo local puede estar en dos categorías (restaurante y bar): solo una vez.
    if (wanted.has(p.id)) return true;
    const name = fold(p.name);
    if (seenNames.has(name)) return false;
    seenNames.add(name);
    return true;
  });
  const of = (role) => pool.filter((p) => roleOf(p) === role);
  const used = new Set();

  // 1. Visitas: se reparten por sectores para no cruzar la isla varias veces al día.
  const perDay = PACES[pace] || PACES.normal;
  const visits = of('visit').sort((a, b) => loopAngle(a) - loopAngle(b));
  const sectors = chunk(visits, total).map((sector) => {
    const fixed = sector.filter((p) => wanted.has(p.id));
    const need = Math.max(0, perDay - fixed.length);
    const others = sector.filter((p) => !wanted.has(p.id));
    // Un alojamiento solo se sugiere como parada si no hay suficientes atracciones.
    const sights = others.filter((p) => !fold(p.note).includes('alojamiento'));
    const chosen = new Set([...fixed, ...spread(sights.length >= need ? sights : others, need, variant)]);
    return sector.filter((p) => chosen.has(p));
  });

  // 2. Clubes de playa: uno cada dos días, y los que el cliente marcó.
  const beaches = of('beach');
  const beachOf = sectors.map(() => []);
  const nearestDay = (p) => sectors.reduce((best, s, i) => {
    const km = distanceKm(p, centroid(s)) + beachOf[i].length * 5;
    return km < best.km ? { km, i } : best;
  }, { km: Infinity, i: 0 }).i;
  beaches.filter((p) => wanted.has(p.id)).forEach((p) => { beachOf[nearestDay(p)].push(p); used.add(p.id); });
  const beachQuota = Math.max(0, Math.ceil(total / 2) - used.size);
  spread(beaches.filter((p) => !used.has(p.id)), Math.min(beachQuota, beaches.length), variant)
    .forEach((p) => { const i = nearestDay(p); if (!beachOf[i].length) { beachOf[i].push(p); used.add(p.id); } });

  // 3. Comidas: buena calificación, cerca de donde se está y dentro del presupuesto.
  const limit = BUDGETS[budget] ?? BUDGETS.medio;
  const score = (p, near) => {
    const price = priceOf(p, prices);
    const over = price ? Math.max(0, price.max - limit) / 40000 : 0;
    const hotel = fold(p.note).includes('hotel') ? 0.6 : 0;
    return (wanted.has(p.id) ? 100 : 0) + ratingOf(p) - distanceKm(p, near) * 0.35 - over - hotel;
  };
  const take = (role, near) => {
    const list = of(role).filter((p) => !used.has(p.id)).sort((a, b) => score(b, near) - score(a, near));
    if (!list.length) return [];
    const top = list.filter((p) => !wanted.has(p.id)).slice(0, 4);
    const pick = wanted.has(list[0].id) ? list[0] : top[variant % top.length];
    used.add(pick.id);
    return [pick];
  };

  const bars = of('bar').length;
  const barEvery = bars ? Math.max(1, Math.floor(total / Math.min(bars, total))) : 0;
  const plan = sectors.map((sector, i) => {
    const half = Math.ceil(sector.length / 2);
    const morning = sector.slice(0, half);
    const afternoon = [...sector.slice(half), ...beachOf[i]];
    const breakfast = take('breakfast', CENTER);
    const lunch = take('meal', centroid(morning.slice(-1).length ? morning.slice(-1) : beachOf[i]));
    const dinner = take('meal', CENTER);
    const bar = barEvery && i % barEvery === 0 ? take('bar', CENTER) : [];
    return [...breakfast, ...morning, ...lunch, ...afternoon, ...dinner, ...bar].map((p) => p.id);
  });

  // 4. Lo que el cliente marcó y no cupo (más comidas que días, una gasolinera…) va al día más cercano.
  const planned = new Set(plan.flat());
  const byId = Object.fromEntries(points.map((p) => [p.id, p]));
  pool.filter((p) => wanted.has(p.id) && !planned.has(p.id)).forEach((p) => {
    const best = plan.reduce((acc, stops, i) => {
      const km = distanceKm(p, centroid(stops.map((id) => byId[id]).filter((x) => roleOf(x) === 'visit'))) + stops.length * 0.8;
      return km < acc.km ? { km, i } : acc;
    }, { km: Infinity, i: 0 }).i;
    plan[best] = insertStop(plan[best], p, byId);
  });
  return plan;
}

// Agrega un punto al día en el lugar más natural (el más cercano entre las
// visitas; bares y comidas extra, al final de la tarde).
export function insertStop(stops, point, byId) {
  if (stops.includes(point.id)) return stops;
  const role = roleOf(point);
  if (role === 'breakfast') return [point.id, ...stops];
  if (role === 'bar') return [...stops, point.id];
  let at = stops.length;
  // No poner visitas después de la cena.
  while (at > 0 && ['bar', 'meal'].includes(roleOf(byId[stops[at - 1]]))) at -= 1;
  if (role === 'meal') return [...stops.slice(0, at), point.id, ...stops.slice(at)];
  let best = { km: Infinity, i: at };
  for (let i = 0; i < at; i += 1) {
    const other = byId[stops[i]];
    if (roleOf(other) === 'breakfast') continue;
    const km = distanceKm(point, other) ?? Infinity;
    if (km < best.km) best = { km, i: i + 1 };
  }
  return [...stops.slice(0, best.i), point.id, ...stops.slice(best.i)];
}

// ---------- Horario ----------
const travelMinutes = (a, b) => (a && b ? Math.round(5 + (distanceKm(a, b) * 1.4 * 60) / 25) : 0);
const roundUp = (minutes, step = 15) => Math.ceil(minutes / step) * step;
export const formatTime = (minutes) => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

// Hora aproximada de cada parada: el almuerzo no empieza antes de las 12:00, la
// cena antes de las 18:30 ni el bar antes de las 20:30.
export function schedule(points) {
  let clock = points[0] && roleOf(points[0]) === 'breakfast' ? 8 * 60 : 9 * 60;
  let meals = 0;
  return points.map((point, i) => {
    const role = roleOf(point);
    clock += travelMinutes(points[i - 1], point);
    let slot = role;
    if (role === 'meal') {
      slot = clock >= 17 * 60 || meals > 0 ? 'dinner' : 'lunch';
      clock = Math.max(clock, slot === 'lunch' ? 12 * 60 : 18 * 60 + 30);
      meals += 1;
    }
    if (role === 'bar') clock = Math.max(clock, 20 * 60 + 30);
    clock = roundUp(clock);
    const start = clock;
    clock += MINUTES[role];
    return { point, slot, start, time: formatTime(start) };
  });
}

// Ruta del día en Google Maps con coordenadas (máximo 9 paradas intermedias).
export function dayRouteUrl(points) {
  if (!points.length) return 'https://www.google.com/maps';
  const c = (p) => `${p.lat},${p.lng}`;
  const via = points.slice(1, -1).slice(0, 9).map(c).join('|');
  const origin = points.length > 1 ? `&origin=${encodeURIComponent(c(points[0]))}` : '';
  return `https://www.google.com/maps/dir/?api=1${origin}&destination=${encodeURIComponent(c(points[points.length - 1]))}${via ? `&waypoints=${encodeURIComponent(via)}` : ''}&travelmode=driving`;
}
