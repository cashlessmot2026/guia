// Analítica propia (tabla analytics_events). Usa números al azar guardados en el
// navegador: no se registran la IP, el nombre ni la ubicación GPS.
import { supabase } from './supabase.js';
import { uid } from './store.js';

function stored(storage, key) {
  try {
    const box = window[storage];
    let id = box.getItem(key);
    if (!id) { id = uid(); box.setItem(key, id); }
    return id;
  } catch { return uid(); }
}

let visitor;
let session;
// Identificador de este navegador. También une al cliente con sus itinerarios.
export function visitorId() { visitor = visitor || stored('localStorage', 'sax-visitor'); return visitor; }
const sessionId = () => { session = session || stored('sessionStorage', 'sax-session'); return session; };

const device = () => {
  const touch = window.matchMedia?.('(pointer: coarse)').matches;
  const side = Math.min(window.screen.width, window.screen.height);
  return !touch ? 'computador' : side >= 600 ? 'tablet' : 'celular';
};

let missingTable = false;
let last = { key: '', at: 0 };

export async function track(event, { path = null, lang = null } = {}) {
  if (missingTable || import.meta.env.DEV) return;
  const key = `${event}:${path}`;
  if (key === last.key && Date.now() - last.at < 1000) return;
  last = { key, at: Date.now() };
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || null;
    const { zoneInfo } = await import('../data/timezones.js');
    const { error } = await supabase.from('analytics_events').insert({
      visitor_id: visitorId(), session_id: sessionId(), event, path: path?.slice(0, 120) || null, lang,
      device: device(), timezone, country: zoneInfo(timezone)?.country || null,
    });
    // Falta ejecutar supabase/analitica.sql: no insistir en esta visita.
    if (error && ['PGRST205', '42P01'].includes(error.code)) missingTable = true;
  } catch { /* sin conexión: esta visita no se cuenta */ }
}

// Pantalla que se registra: "inicio", "descanso", "seccion/explore", "lugar/johnny"…
export function pagePath(route) {
  return ['seccion', 'lugar', 'negocio', 'itinerario', 'oferta'].includes(route.name) && route.param ? `${route.name}/${route.param}` : route.name;
}
