import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Eye, RefreshCw, Route, UserRound, Users } from 'lucide-react';
import { useApp } from '../context.js';
import { STREET_TILE_URL } from '../config.js';
import { escapeHtml } from '../lib/geo.js';
import { fetchAnalytics, isMissingSql } from '../lib/api.js';
import { LANGS } from '../lib/i18n.js';
import { placeName } from '../lib/planner.js';
import { countryPoint, zoneInfo } from '../data/timezones.js';

const RANGES = [[7, '7 días'], [30, '30 días'], [90, '90 días'], [364, '1 año']];
const PAGES = {
  inicio: 'Inicio', itinerarios: 'Itinerarios', itinerario: 'Itinerario', crear: 'Personalizar paradas', plan: 'Planea tu viaje por días', mapa: 'Mi Ruta (mapa)',
  viaje: 'Mi Viaje', negocios: 'Negocios aliados', negocio: 'Negocio', lugar: 'Lugar', explorar: 'Explorar lugares', favoritos: 'Mis favoritos',
  reservas: 'Mis reservas', seccion: 'Sección', descanso: '¿Necesitas un descanso?', kriol: 'Traductor Kriol',
};
const DEVICES = { celular: 'Celular', tablet: 'Tablet', computador: 'Computador' };
const nf = new Intl.NumberFormat('es-CO');
const regions = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['es'], { type: 'region' }) : null;
const countryName = (code) => { try { return (code && regions?.of(code)) || code || 'País desconocido'; } catch { return code; } };
const flag = (code) => (code ? String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0))) : '🌐');
const parseDay = (day) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d); };
const shortDay = (day) => parseDay(day).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
const plural = (n, one, many) => `${nf.format(n)} ${n === 1 ? one : many}`;

export function MissingSql() {
  return (
    <div className="adm-card form-error">
      Falta un paso en Supabase: abre <b>SQL Editor</b>, pega todo el archivo <code>supabase/analitica.sql</code> y toca <b>Run</b>.
      Desde ese momento se empiezan a contar las visitas, los itinerarios y los clientes.
    </div>
  );
}

export default function Analytics() {
  const { catalog } = useApp();
  const [range, setRange] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);
  const load = useCallback(async () => {
    const turn = ++latest.current; // si se cambia de periodo rápido, solo vale la última respuesta
    setBusy(true);
    try {
      const next = await fetchAnalytics(range);
      if (turn === latest.current) { setData(next); setError(null); }
    } catch (e) { if (turn === latest.current) setError(e); }
    if (turn === latest.current) setBusy(false);
  }, [range]);
  useEffect(() => { load(); }, [load]);

  const pageLabel = (path) => {
    const [name, id] = path.split('/');
    const item = { seccion: catalog.sections, lugar: catalog.places, negocio: catalog.businesses, itinerario: catalog.itineraries }[name]?.find((x) => x.id === id);
    return item ? `${name === 'seccion' ? '' : `${PAGES[name]}: `}${item.title || item.name}` : PAGES[name] || path;
  };
  const places = useMemo(() => Object.fromEntries((catalog.restPoints || []).map((p) => [p.id, placeName(p)])), [catalog.restPoints]);

  if (error && isMissingSql(error)) return <div className="adm-body"><MissingSql /></div>;
  if (error) return <div className="adm-body"><p className="form-error">No se pudo cargar la analítica: {error.message}</p><button className="btn btn-light full" onClick={load}><RefreshCw size={17} /> Reintentar</button></div>;
  if (!data) return <div className="adm-body"><p className="muted center">Cargando analítica…</p></div>;

  const created = data.plans + data.custom_routes;
  return (
    <div className="adm-body analytics" aria-busy={busy}>
      <div className="an-filters">
        <div className="pills flush" role="group" aria-label="Periodo">
          {RANGES.map(([n, label]) => <button key={n} aria-pressed={range === n} className={range === n ? 'selected' : ''} onClick={() => setRange(n)}>{label}</button>)}
        </div>
        <button className="icon-btn soft" onClick={load} disabled={busy} aria-label="Actualizar"><RefreshCw size={18} /></button>
      </div>
      <div className="kpis four">
        <div className="kpi"><Eye size={20} /><b>{nf.format(data.views)}</b><small>Vistas</small></div>
        <div className="kpi"><Users size={20} /><b>{nf.format(data.visitors)}</b><small>Visitantes</small></div>
        <div className="kpi"><Route size={20} /><b>{nf.format(created)}</b><small>Itinerarios creados</small></div>
        <div className="kpi"><UserRound size={20} /><b>{nf.format(data.clients)}</b><small>Clientes nuevos</small></div>
      </div>
      <p className="hint">Desde el inicio: {plural(data.views_total, 'vista', 'vistas')} y {plural(data.clients_total, 'cliente', 'clientes')} con datos. Tus propias visitas no se cuentan mientras tengas la sesión de administrador abierta.</p>

      <div className="adm-card"><h3 className="block-title">Vistas por {data.by_day.length > 92 ? 'semana' : 'día'}</h3><DayChart rows={data.by_day} /></div>

      <div className="an-grid">
        <div className="adm-card"><h3 className="block-title">Pestañas más visitadas</h3>
          <Bars rows={data.pages.map((p) => ({ key: p.path, label: pageLabel(p.path), value: p.views, note: plural(p.visitors, 'visitante', 'visitantes') }))} limit={10} empty="Aún no hay visitas en este periodo." />
        </div>
        <div className="adm-card"><h3 className="block-title">Itinerarios</h3>
          <Bars rows={[
            { key: 'plan', label: 'Creados por días', value: data.plans },
            { key: 'custom', label: 'Rutas personalizadas', value: data.custom_routes },
            { key: 'preset', label: 'Itinerarios listos que iniciaron', value: data.preset_routes },
          ]} />
          <p className="hint">{plural(data.planners, 'visitante creó', 'visitantes crearon')} su propio itinerario{data.visitors ? ` (${Math.round((data.planners / data.visitors) * 100)} % del total)` : ''}. Instalaciones de la app: {nf.format(data.installs)}.</p>
          {data.top_places.length > 0 && <>
            <h3 className="block-title">Lugares más usados en los itinerarios</h3>
            <Bars rows={data.top_places.map((p) => ({ key: p.id, label: places[p.id] || p.id, value: p.plans }))} limit={5} />
          </>}
        </div>
      </div>

      <div className="adm-card"><h3 className="block-title">Dónde se abre la app</h3>
        {data.countries.length > 0 && <WorldMap zones={data.zones} />}
        <Bars rows={data.countries.map((c) => ({ key: c.country || '-', label: `${flag(c.country)} ${countryName(c.country)}`, value: c.visitors, note: plural(c.views, 'vista', 'vistas') }))} limit={10} empty="Aún no hay visitas en este periodo." />
        <p className="hint">Visitantes por país, según la conexión o la zona horaria del dispositivo. Es aproximado: no se usa el GPS ni se guarda la dirección IP. El punto del mapa marca el país o su zona horaria, no la ciudad exacta.</p>
      </div>

      <div className="an-grid">
        <div className="adm-card"><h3 className="block-title">Dispositivos</h3><Bars rows={data.devices.map((d) => ({ key: d.name, label: DEVICES[d.name] || d.name, value: d.visitors }))} empty="Sin datos todavía." /></div>
        <div className="adm-card"><h3 className="block-title">Idiomas</h3><Bars rows={data.langs.map((l) => ({ key: l.name, label: LANGS.find((x) => x.code === l.name)?.label || l.name, value: l.visitors }))} empty="Sin datos todavía." /></div>
      </div>
    </div>
  );
}

// Barras horizontales con el valor escrito al lado (no depende del color).
function Bars({ rows, limit = 20, empty = '' }) {
  const [all, setAll] = useState(false);
  if (!rows.length) return <p className="muted">{empty}</p>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <>
      <ul className="an-bars">
        {(all ? rows : rows.slice(0, limit)).map((r) => (
          <li key={r.key}>
            <div><span>{r.label}</span><b>{nf.format(r.value)}{r.note && <small> · {r.note}</small>}</b></div>
            <i style={{ width: r.value ? `max(4px, ${(r.value / max) * 100}%)` : 0 }} />
          </li>
        ))}
      </ul>
      {rows.length > limit && <button className="btn btn-ghost btn-sm" onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver todos (${rows.length})`}</button>}
    </>
  );
}

const niceMax = (n) => {
  if (n <= 4) return 4;
  const base = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 4, 6, 8, 10].map((k) => k * base).find((v) => v >= n);
};

// Columnas de vistas por día. Con periodos largos se agrupan por semana para que se lean.
function DayChart({ rows }) {
  const [hover, setHover] = useState(null);
  const weekly = rows.length > 92;
  const bars = useMemo(() => {
    if (!weekly) return rows.map((r) => ({ label: shortDay(r.day), views: r.views, visitors: r.visitors }));
    const out = [];
    for (let end = rows.length; end > 0; end -= 7) {
      const part = rows.slice(Math.max(0, end - 7), end);
      out.unshift({ label: `${shortDay(part[0].day)} – ${shortDay(part[part.length - 1].day)}`, views: part.reduce((s, r) => s + r.views, 0) });
    }
    return out;
  }, [rows, weekly]);
  const top = niceMax(Math.max(...bars.map((b) => b.views)));
  const active = hover != null ? bars[hover] : null;
  const ticks = [0, Math.floor((bars.length - 1) / 2), bars.length - 1].filter((v, i, a) => a.indexOf(v) === i);
  return (
    <div className="day-chart">
      <div className="day-plot" onMouseLeave={() => setHover(null)}>
        {[top, top / 2].map((v) => <span key={v} className="day-grid" style={{ bottom: `${(v / top) * 100}%` }}><em>{nf.format(v)}</em></span>)}
        <div className="day-bars">
          {bars.map((b, i) => (
            <button key={i} type="button" className={hover === i ? 'is-on' : ''} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} onClick={() => setHover(i)} aria-label={`${b.label}: ${plural(b.views, 'vista', 'vistas')}`}>
              <i style={{ height: b.views ? `max(3px, ${(b.views / top) * 100}%)` : 0 }} />
            </button>
          ))}
        </div>
        {active && (
          <div className="day-tip" style={{ left: `clamp(80px, calc(34px + (100% - 34px) * ${(hover + 0.5) / bars.length}), calc(100% - 80px))` }}>
            <b>{plural(active.views, 'vista', 'vistas')}</b><small>{active.label}{active.visitors != null ? ` · ${plural(active.visitors, 'visitante', 'visitantes')}` : ''}</small>
          </div>
        )}
      </div>
      <div className="day-axis">{ticks.map((i) => <span key={i}>{bars[i].label}</span>)}</div>
      <details className="day-table"><summary>Ver tabla</summary>
        <table><thead><tr><th>{weekly ? 'Semana' : 'Día'}</th><th>Vistas</th>{!weekly && <th>Visitantes</th>}</tr></thead>
          <tbody>{bars.map((b, i) => <tr key={i}><td>{b.label}</td><td>{nf.format(b.views)}</td>{!weekly && <td>{nf.format(b.visitors)}</td>}</tr>).reverse()}</tbody></table>
      </details>
    </div>
  );
}

// Un círculo por zona horaria del país (o por país si la zona no coincide).
function WorldMap({ zones }) {
  const elRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  useEffect(() => {
    const map = L.map(elRef.current, { center: [18, -40], zoom: 2, minZoom: 0, zoomSnap: 0.5, maxZoom: 6, scrollWheelZoom: false, worldCopyJump: true });
    map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    L.tileLayer(STREET_TILE_URL, { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => map.remove();
  }, []);
  useEffect(() => {
    const spots = {};
    zones.forEach((z) => {
      const zone = zoneInfo(z.timezone);
      const at = zone && (!z.country || zone.country === z.country) ? zone : countryPoint(z.country);
      if (!at) return;
      const key = `${at.lat},${at.lng}`;
      spots[key] = spots[key] || { at, name: countryName(z.country || zone?.country), visitors: 0, views: 0 };
      spots[key].visitors += z.visitors;
      spots[key].views += z.views;
    });
    const list = Object.values(spots).sort((a, b) => b.visitors - a.visitors);
    const max = Math.max(1, ...list.map((s) => s.visitors));
    layerRef.current.clearLayers();
    list.forEach((s) => {
      L.circleMarker([s.at.lat, s.at.lng], { radius: 6 + 14 * Math.sqrt(s.visitors / max), color: '#fff', weight: 2, fillColor: '#0b5bd3', fillOpacity: 0.75 })
        .bindTooltip(`<b>${escapeHtml(s.name)}</b><br>${plural(s.visitors, 'visitante', 'visitantes')} · ${plural(s.views, 'vista', 'vistas')}`).addTo(layerRef.current);
    });
    if (list.length > 1) mapRef.current.fitBounds(list.map((s) => [s.at.lat, s.at.lng]), { padding: [30, 30], maxZoom: 4 });
    else if (list.length) mapRef.current.setView([list[0].at.lat, list[0].at.lng], 3);
  }, [zones]);
  return <div className="world-map" ref={elRef} role="group" aria-label="Mapa del mundo con los países desde donde se abre la app. La lista de abajo tiene los mismos datos." />;
}
