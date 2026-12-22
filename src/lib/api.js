import { supabase } from './supabase.js';
import { STORAGE_BUCKET } from '../config.js';
import { uid } from './store.js';
import * as seed from '../data/seed.js';
import * as content from '../data/content.js';
import { KRIOL_CATEGORIES, KRIOL_ENTRIES } from '../data/kriol.js';
import { EMPTY_MARKETING, fetchMarketing } from './marketing.js';
import { stopIdOf, stopRow } from './stops.js';

const num = (value) => (value == null || value === '' ? null : Number(value));

const mapCategory = (r) => ({ id: r.id, name: r.name, emoji: r.emoji, tone: r.tone, sortOrder: r.sort_order });
const mapPlace = (r) => ({
  id: r.id, name: r.name, categoryId: r.category_id, group: r.group_name, emoji: r.emoji, area: r.area,
  duration: r.duration, image: r.image_url, tagline: r.tagline, description: r.description, tip: r.tip,
  lat: num(r.lat), lng: num(r.lng), rating: num(r.rating), featured: r.featured, sortOrder: r.sort_order,
});
const mapItinerary = (r, stops) => {
  const own = stops.filter((s) => s.itinerary_id === r.id && stopIdOf(s)).sort((a, b) => a.position - b.position);
  return {
    id: r.id, title: r.title, subtitle: r.subtitle, badge: r.badge, badgeIcon: r.badge_icon, color: r.color,
    duration: r.duration, image: r.image_url, rating: num(r.rating), description: r.description, sortOrder: r.sort_order,
    featured: !!r.featured, price: r.price_text || '', active: r.active !== false, i18n: r.i18n || {},
    stops: own.map(stopIdOf), stopNotes: own.map((s) => s.note || ''),
  };
};
export const mapBusiness = (r) => ({
  id: r.id, name: r.name, categoryId: r.category_id, category: r.category, tagline: r.tagline, description: r.description,
  level: r.level, priority: r.priority, active: r.active, image: r.image_url, gallery: r.gallery || [],
  phone: r.phone, whatsapp: r.whatsapp, website: r.website, address: r.address, lat: num(r.lat), lng: num(r.lng),
  rating: num(r.rating), reviewsCount: r.reviews_count, ctaLabel: r.cta_label,
});
const businessRow = (b) => ({
  name: b.name?.trim(), category_id: b.categoryId || null, category: b.category || null, tagline: b.tagline || null,
  description: b.description || null, level: b.level || 'Normal', priority: Number(b.priority) || 100, active: !!b.active,
  image_url: b.image || null, gallery: (b.gallery || []).filter(Boolean), phone: b.phone || null, whatsapp: b.whatsapp || null,
  website: b.website || null, address: b.address || null, lat: num(b.lat), lng: num(b.lng), rating: num(b.rating),
  reviews_count: b.reviewsCount === '' || b.reviewsCount == null ? null : Number(b.reviewsCount), cta_label: b.ctaLabel || 'Reservar Ahora',
});

export function fallbackCatalog() {
  return {
    categories: seed.CATEGORIES, places: seed.PLACES, itineraries: seed.ITINERARIES,
    businesses: seed.BUSINESSES, settings: seed.SETTINGS, source: 'local',
    sections: content.SECTIONS, banners: content.BANNERS,
    restCategories: content.REST_CATEGORIES, restPoints: content.REST_POINTS, contentSource: 'local',
    kriolCategories: KRIOL_CATEGORIES, kriolEntries: KRIOL_ENTRIES, kriolSource: 'local',
    ...EMPTY_MARKETING,
  };
}

export async function fetchCatalog() {
  const results = await Promise.all([
    supabase.from('categories').select('*').eq('active', true).order('sort_order'),
    supabase.from('places').select('*').eq('active', true).order('sort_order'),
    // Sin filtro: el turista solo recibe los publicados (RLS); el admin, también los borradores.
    supabase.from('itineraries').select('*').order('sort_order'),
    supabase.from('itinerary_stops').select('*').order('position'),
    supabase.from('businesses').select('*').order('priority').order('created_at'),
    supabase.from('app_settings').select('*'),
  ]);
  const failed = results.find((r) => r.error);
  if (failed) throw failed.error;
  const [cats, places, its, stops, biz, settings] = results.map((r) => r.data || []);
  if (!places.length && !biz.length) throw new Error('La base de datos está vacía: ejecuta supabase/schema.sql');
  return {
    categories: cats.map(mapCategory),
    places: places.map(mapPlace),
    itineraries: its.filter((r) => r.active !== false).map((r) => mapItinerary(r, stops)),
    itinerariesAll: its.map((r) => mapItinerary(r, stops)),
    businesses: biz.map(mapBusiness),
    settings: { ...seed.SETTINGS, ...Object.fromEntries(settings.map((s) => [s.key, s.value])) },
    source: 'supabase',
    ...(await fetchContent()),
    ...(await fetchMarketing()),
  };
}

// ---------- Contenido Livingsai (menú, banners y mapa de descanso) ----------
const mapSection = (r) => ({
  id: r.id, parentId: r.parent_id, kind: r.kind || 'tile', emoji: r.emoji, tone: r.tone, sortOrder: r.sort_order, active: r.active,
  title: r.title, subtitle: r.subtitle, body: r.body, image: r.image_url, link: r.link, i18n: r.i18n || {},
});
const sectionRow = (s) => ({
  id: s.id, parent_id: s.parentId || null, kind: s.kind || 'tile', emoji: s.emoji || null, tone: s.tone || 'blue',
  sort_order: Number(s.sortOrder) || 0, active: !!s.active, title: s.title?.trim(), subtitle: s.subtitle || null,
  body: s.body || null, image_url: s.image || null, link: s.link || null, i18n: s.i18n || {},
});
const mapBanner = (r) => ({
  id: r.id, title: r.title, subtitle: r.subtitle, ctaLabel: r.cta_label, link: r.link, image: r.image_url,
  style: r.style || 'blue', sortOrder: r.sort_order, active: r.active, i18n: r.i18n || {},
});
const bannerRow = (b) => ({
  title: b.title?.trim(), subtitle: b.subtitle || null, cta_label: b.ctaLabel || null, link: b.link || null, image_url: b.image || null,
  style: b.style || 'blue', sort_order: Number(b.sortOrder) || 0, active: !!b.active, i18n: b.i18n || {},
});
const mapRestCategory = (r) => ({ id: r.id, name: r.name, emoji: r.emoji, color: r.color, sortOrder: r.sort_order, active: r.active, i18n: r.i18n || {} });
const restCategoryRow = (c) => ({
  id: c.id, name: c.name?.trim(), emoji: c.emoji || '📍', color: c.color || '#1668f0', sort_order: Number(c.sortOrder) || 0, active: !!c.active, i18n: c.i18n || {},
});
const mapRestPoint = (r) => ({
  id: r.id, name: r.name, categoryId: r.category_id, note: r.note, phone: r.phone, lat: num(r.lat), lng: num(r.lng),
  sortOrder: r.sort_order, active: r.active, i18n: r.i18n || {},
});
const restPointRow = (p) => ({
  name: p.name?.trim(), category_id: p.categoryId || null, note: p.note || null, phone: p.phone || null,
  lat: num(p.lat), lng: num(p.lng), sort_order: Number(p.sortOrder) || 0, active: !!p.active, i18n: p.i18n || {},
});

// Traductor Kriol
const mapKriolCategory = (r) => ({ id: r.id, name: r.name, emoji: r.emoji, sortOrder: r.sort_order, active: r.active, i18n: r.i18n || {} });
const mapKriolEntry = (r) => ({
  id: r.id, kriol: r.kriol, pron: r.pron || '', kind: r.kind || 'phrase', categoryId: r.category_id, tr: r.tr || {},
  notes: r.notes || '', audio: r.audio_url || '', verified: !!r.verified, sortOrder: r.sort_order, active: r.active, updatedAt: r.updated_at,
});
const kriolRow = (e) => {
  const tr = Object.fromEntries(Object.entries(e.tr || {}).map(([k, v]) => [k, String(v || '').trim()]).filter(([, v]) => v));
  return {
    kriol: e.kriol?.trim(), pron: e.pron?.trim() || null, kind: e.kind === 'word' ? 'word' : 'phrase', category_id: e.categoryId || null, tr,
    notes: e.notes?.trim() || null, audio_url: e.audio || null, verified: !!e.verified, sort_order: Number(e.sortOrder) || 0, active: e.active !== false,
  };
};

async function fetchKriol() {
  const [cats, entries] = await Promise.all([
    supabase.from('kriol_categories').select('*').order('sort_order'),
    supabase.from('kriol_entries').select('*').order('sort_order').order('kriol'),
  ]);
  if (cats.error || entries.error) {
    console.warn('[Supabase] traductor kriol local:', (cats.error || entries.error).message);
    return { kriolCategories: KRIOL_CATEGORIES, kriolEntries: KRIOL_ENTRIES, kriolSource: 'local' };
  }
  return { kriolCategories: cats.data.map(mapKriolCategory), kriolEntries: entries.data.map(mapKriolEntry), kriolSource: 'supabase' };
}

export async function saveKriolEntry(entry) {
  const row = kriolRow(entry);
  if (!row.kriol) throw new Error('Escribe la palabra o frase en kriol');
  if (!Object.keys(row.tr).length) throw new Error('Escribe la palabra en al menos un idioma');
  return mapKriolEntry(await upsert('kriol_entries', row, entry.id));
}

export async function saveKriolEntries(list) {
  const rows = list.map(kriolRow).filter((r) => r.kriol && Object.keys(r.tr).length);
  if (!rows.length) throw new Error('No hay filas válidas para importar');
  const { error } = await supabase.from('kriol_entries').insert(rows);
  if (error) throw error;
  return rows.length;
}

// "Memoria" del traductor: frases que los turistas buscan y que aún no están en el diccionario.
// Se guardan sin datos personales para que el admin las agregue.
export async function logKriolMiss(query, lang) {
  const text = String(query || '').trim().toLowerCase().slice(0, 120);
  if (text.length < 2) return;
  const { error } = await supabase.from('kriol_misses').insert({ query: text, lang });
  if (error) console.warn('[Kriol] no se pudo registrar la búsqueda:', error.message);
}

export async function fetchKriolMisses() {
  const { data, error } = await supabase.from('kriol_misses').select('query, lang, created_at').order('created_at', { ascending: false }).limit(3000);
  if (error) throw error;
  return data || [];
}

export async function deleteKriolMisses(query) {
  const { error } = await supabase.from('kriol_misses').delete().eq('query', query);
  if (error) throw error;
}

// Si las tablas nuevas aún no existen (falta ejecutar supabase/livingsai.sql), usa el contenido local.
export async function fetchContent() {
  const results = await Promise.all([
    supabase.from('sections').select('*').order('sort_order'),
    supabase.from('banners').select('*').order('sort_order'),
    supabase.from('rest_categories').select('*').order('sort_order'),
    supabase.from('rest_points').select('*').order('sort_order').order('name'),
  ]);
  if (results.some((r) => r.error)) {
    console.warn('[Supabase] contenido Livingsai local:', results.find((r) => r.error).error.message);
    return { sections: content.SECTIONS, banners: content.BANNERS, restCategories: content.REST_CATEGORIES, restPoints: content.REST_POINTS, contentSource: 'local', ...(await fetchKriol()) };
  }
  const [sections, banners, cats, points] = results.map((r) => r.data || []);
  return {
    ...(await fetchKriol()),
    sections: sections.map(mapSection), banners: banners.map(mapBanner),
    restCategories: cats.map(mapRestCategory), restPoints: points.map(mapRestPoint), contentSource: 'supabase',
  };
}

async function upsert(table, row, id) {
  const query = id ? supabase.from(table).update(row).eq('id', id).select().single() : supabase.from(table).insert(row).select().single();
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function deleteRow(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw error;
}

export async function saveSection(section, isNew) {
  const row = sectionRow(section);
  if (!row.title) throw new Error('El título es obligatorio');
  if (!row.id) throw new Error('El identificador es obligatorio');
  if (isNew) {
    const { data, error } = await supabase.from('sections').insert(row).select().single();
    if (error) throw error;
    return mapSection(data);
  }
  return mapSection(await upsert('sections', row, row.id));
}

export async function saveBanner(banner) {
  const row = bannerRow(banner);
  if (!row.title) throw new Error('El título es obligatorio');
  return mapBanner(await upsert('banners', row, banner.id));
}

export async function saveRestCategory(category, isNew) {
  const row = restCategoryRow(category);
  if (!row.name) throw new Error('El nombre es obligatorio');
  if (!row.id) throw new Error('El identificador es obligatorio');
  if (isNew) {
    const { data, error } = await supabase.from('rest_categories').insert(row).select().single();
    if (error) throw error;
    return mapRestCategory(data);
  }
  return mapRestCategory(await upsert('rest_categories', row, row.id));
}

export async function saveRestPoint(point) {
  const row = restPointRow(point);
  if (!row.name) throw new Error('El nombre es obligatorio');
  if (row.lat == null || row.lng == null || Number.isNaN(row.lat) || Number.isNaN(row.lng)) throw new Error('Ubica el punto en el mapa o escribe sus coordenadas');
  return mapRestPoint(await upsert('rest_points', row, point.id));
}

export async function reorderRows(table, ids) {
  const results = await Promise.all(ids.map((id, index) => supabase.from(table).update({ sort_order: index + 1 }).eq('id', id)));
  const failed = results.find((r) => r.error);
  if (failed) throw failed.error;
}

export function subscribeCatalog(onChange) {
  let timer;
  const debounced = () => { clearTimeout(timer); timer = setTimeout(onChange, 400); };
  const channel = supabase
    .channel('catalogo')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'businesses' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'app_settings' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'sections' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'banners' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'rest_points' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'rest_categories' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'kriol_entries' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'kriol_categories' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'promo_screens' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'itineraries' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'itinerary_stops' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'promotions' }, debounced)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'geofences' }, debounced)
    .subscribe();
  return () => { clearTimeout(timer); supabase.removeChannel(channel); };
}

// ---------- Visitantes ----------
const tracked = new Set();
export function trackEvent(businessId, event) {
  if (!businessId) return;
  const key = `${businessId}:${event}`;
  if (event === 'view' && tracked.has(key)) return;
  tracked.add(key);
  supabase.from('business_events').insert({ business_id: businessId, event }).then(() => {}, () => {});
}

export async function createReservation(data) {
  const id = uid();
  const { error } = await supabase.from('reservations').insert({
    id, business_id: data.businessId, customer_name: data.name, phone: data.phone,
    reservation_date: data.date || null, people: Number(data.people) || 1, notes: data.notes || null,
  });
  if (error) throw error;
  trackEvent(data.businessId, 'reserve');
  return id;
}

// ---------- Administración ----------
export async function checkIsAdmin() {
  const { data, error } = await supabase.rpc('is_admin');
  if (error) return false;
  return data === true;
}

export async function saveBusiness(business) {
  const row = businessRow(business);
  if (!row.name) throw new Error('El nombre es obligatorio');
  const query = business.id
    ? supabase.from('businesses').update(row).eq('id', business.id).select().single()
    : supabase.from('businesses').insert(row).select().single();
  const { data, error } = await query;
  if (error) throw error;
  return mapBusiness(data);
}

export async function deleteBusiness(id) {
  const { error } = await supabase.from('businesses').delete().eq('id', id);
  if (error) throw error;
}

export async function reorderBusinesses(ids) {
  const results = await Promise.all(ids.map((id, index) => supabase.from('businesses').update({ priority: (index + 1) * 10 }).eq('id', id)));
  const failed = results.find((r) => r.error);
  if (failed) throw failed.error;
}

// Lugares e itinerarios: el admin edita textos e imagen de los que ya existen.
// Con RLS, un usuario sin permiso no recibe error sino 0 filas: se avisa.
async function updateOwn(table, id, row) {
  const { data, error } = await supabase.from(table).update(row).eq('id', id).select('id');
  if (error) throw error;
  if (!data?.length) throw new Error('No se guardó: revisa que tu usuario sea administrador.');
}

export async function savePlace(p) {
  return updateOwn('places', p.id, {
    name: p.name?.trim(), tagline: p.tagline || null, area: p.area || null, duration: p.duration || null,
    description: p.description || null, tip: p.tip || null, image_url: p.image || null, featured: !!p.featured,
  });
}

// Itinerario completo (datos + paradas) en un solo paso: supabase/itinerarios.sql.
export async function saveItineraryFull(it) {
  const title = String(it.title || '').trim();
  if (!title) throw new Error('El título es obligatorio');
  if (!it.stops?.length) throw new Error('Agrega al menos una parada');
  const { data, error } = await supabase.rpc('save_itinerary', {
    p: {
      id: it.id, title, subtitle: it.subtitle || '', badge: it.badge || '', badge_icon: it.badgeIcon || '', color: it.color || 'blue',
      duration: it.duration || '', description: it.description || '', image_url: it.image || '', price_text: it.price || '',
      rating: it.rating === '' || it.rating == null ? '' : String(it.rating), featured: !!it.featured, active: it.active !== false,
      sort_order: String(Number(it.sortOrder) || 100), i18n: it.i18n || {},
      stops: it.stops.map((id, i) => stopRow(id, it.stopNotes?.[i])),
    },
  });
  if (error) {
    if (isMissingSql(error)) throw new Error('Falta ejecutar supabase/itinerarios.sql en Supabase');
    throw error;
  }
  return data;
}

export async function setSetting(key, value) {
  const { error } = await supabase.from('app_settings').upsert({ key, value });
  if (error) throw error;
}

export async function uploadImage(file, folder = 'negocios') {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const path = `${folder}/${uid()}.${ext}`;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type });
  if (error) throw error;
  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function fetchStats(days = 30) {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const { data, error } = await supabase.from('business_events').select('business_id,event,created_at').gte('created_at', since).limit(10000);
  if (error) throw error;
  return data || [];
}

export async function fetchReservations() {
  const { data, error } = await supabase.from('reservations').select('*').order('created_at', { ascending: false }).limit(200);
  if (error) throw error;
  return data || [];
}

export async function updateReservationStatus(id, status) {
  const { error } = await supabase.from('reservations').update({ status }).eq('id', id);
  if (error) throw error;
}

// ---------- Itinerarios por días, clientes y analítica (supabase/analitica.sql) ----------
export async function saveClientPlan(plan, visitorId) {
  const { error } = await supabase.rpc('save_client_plan', {
    p: {
      id: plan.id, visitor_id: visitorId, title: plan.title, start_date: plan.startDate || '', days: plan.days.length, people: plan.people,
      cost_min: Math.round(plan.costMin || 0), cost_max: Math.round(plan.costMax || 0), stops: plan.days,
    },
  });
  if (error) throw error;
}

export async function saveClientContact(data) {
  const { error } = await supabase.rpc('save_client', { p: data });
  if (error) throw error;
}

export async function forgetClient(id) {
  const { error } = await supabase.rpc('forget_client', { p_id: id });
  if (error) throw error;
}

export async function fetchAnalytics(days) {
  const { data, error } = await supabase.rpc('admin_analytics', { p_days: days });
  if (error) throw error;
  return data;
}

export async function fetchClients() {
  const [clients, plans] = await Promise.all([
    supabase.from('clients').select('*').order('created_at', { ascending: false }).limit(1000),
    supabase.from('client_plans').select('*').order('created_at', { ascending: false }).limit(1000),
  ]);
  if (clients.error || plans.error) throw clients.error || plans.error;
  return { clients: clients.data, plans: plans.data };
}

export async function updateClient(c) {
  const text = (value) => String(value ?? '').trim() || null;
  if (!text(c.name)) throw new Error('El nombre es obligatorio');
  return updateOwn('clients', c.id, {
    name: text(c.name), email: text(c.email), phone: text(c.phone), country: text(c.country),
    arrival_date: c.arrival_date || null, people: Number(c.people) || null, admin_notes: text(c.admin_notes),
  });
}

// La base de datos todavía no tiene las tablas o funciones nuevas.
export const isMissingSql = (error) => ['PGRST202', 'PGRST205', '42P01', '42883'].includes(error?.code);
