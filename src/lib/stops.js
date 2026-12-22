// Paradas de un itinerario: un lugar (places), un punto del mapa de descanso
// (rest_points, id "rp:<id>") o un negocio aliado (businesses, id "biz:<id>").
// Todas se convierten en objetos con la forma de un lugar para que Mi Ruta,
// el mapa y el detalle del itinerario funcionen igual.

const b64 = (text) => {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
};

// Imagen cuadrada con un emoji sobre un color (para puntos sin foto).
export function emojiImage(emoji, color = '#0b5bd3') {
  const safe = String(color).replace(/[^#a-zA-Z0-9]/g, '') || '#0b5bd3';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="${safe}"/><text x="60" y="80" font-size="58" text-anchor="middle">${emoji || '📍'}</text></svg>`;
  return `data:image/svg+xml;base64,${b64(svg)}`;
}

export const restStopId = (id) => `rp:${id}`;
export const bizStopId = (id) => `biz:${id}`;

// Fila de itinerary_stops → id de parada.
export function stopIdOf(row) {
  if (row.place_id) return row.place_id;
  if (row.rest_point_id) return restStopId(row.rest_point_id);
  if (row.business_id) return bizStopId(row.business_id);
  return null;
}

// Id de parada → columnas de itinerary_stops.
export function stopRow(id, note = '') {
  const text = String(id || '');
  const row = text.startsWith('rp:') ? { rest_point_id: text.slice(3) } : text.startsWith('biz:') ? { business_id: text.slice(4) } : { place_id: text };
  return { ...row, note: String(note || '').trim().slice(0, 200) };
}

// Índice id → lugar con los tres tipos de parada.
export function buildStopIndex({ places = [], restPoints = [], restCategories = [], businesses = [], iconFor } = {}) {
  const index = Object.fromEntries(places.map((p) => [p.id, { ...p, stopKind: 'lugar' }]));
  const cats = Object.fromEntries(restCategories.map((c) => [c.id, c]));
  restPoints.forEach((r) => {
    const cat = cats[r.categoryId];
    const id = restStopId(r.id);
    index[id] = {
      id, stopKind: 'punto', name: r.name, lat: r.lat, lng: r.lng, emoji: cat?.emoji || '📍', group: cat?.name || '',
      area: r.note || cat?.name || '', tagline: r.note || '', description: r.note || '', tip: '', duration: '',
      image: iconFor?.(r) || emojiImage(cat?.emoji, cat?.color), categoryId: null, i18n: r.i18n || {},
    };
  });
  businesses.filter((b) => b.active).forEach((b) => {
    const id = bizStopId(b.id);
    index[id] = {
      id, stopKind: 'aliado', name: b.name, lat: b.lat, lng: b.lng, emoji: '⭐', group: b.category || '', area: b.address || b.category || '',
      tagline: b.tagline || '', description: b.description || '', tip: '', duration: '', image: b.image, rating: b.rating,
      categoryId: b.categoryId, link: `negocio/${b.id}`,
    };
  });
  return index;
}

// A dónde lleva tocar una parada.
export const stopLink = (stop) => stop.link || `lugar/${stop.id}`;
