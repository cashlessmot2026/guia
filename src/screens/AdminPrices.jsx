import { useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context.js';
import { setSetting } from '../lib/api.js';
import { uid } from '../lib/store.js';
import { formatRange, placeName, priceFromNote, roleOf } from '../lib/planner.js';
import { useSaver } from './AdminContent.jsx';

const DEFAULT_EXTRAS = [
  { id: 'transporte', name: 'Alquiler de buggy o moto', amount: 0, per: 'dia', scope: 'grupo' },
  { id: 'gasolina', name: 'Gasolina', amount: 0, per: 'dia', scope: 'grupo' },
  { id: 'lancha', name: 'Paseo en lancha a los cayos', amount: 0, per: 'viaje', scope: 'persona' },
];
const digits = (text) => String(text ?? '').replace(/\D/g, '').slice(0, 9);
const show = (value) => (value === '' || value == null ? '' : Number(value).toLocaleString('es-CO'));
const filled = (value) => value !== '' && value != null;

function MoneyInput({ value, onChange, placeholder, label }) {
  return <span className="money-input"><i>$</i><input inputMode="numeric" value={show(value)} onChange={(event) => onChange(digits(event.target.value))} placeholder={placeholder} aria-label={label} /></span>;
}

// Precios con los que la app calcula el gasto aproximado de cada itinerario.
// Se guardan en app_settings: point_prices = { idPunto: { min, max } } y plan_extras = [gastos].
export default function PricesAdmin() {
  const { catalog } = useApp();
  const [prices, setPrices] = useState(() => ({ ...(catalog.settings.point_prices || {}) }));
  const [extras, setExtras] = useState(() => (Array.isArray(catalog.settings.plan_extras) ? catalog.settings.plan_extras : DEFAULT_EXTRAS));
  const [dirty, setDirty] = useState(false);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [busy, run] = useSaver();
  const saved = catalog.settings.point_prices || {};
  const cats = [...(catalog.restCategories || [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const catById = Object.fromEntries(cats.map((c) => [c.id, c]));
  const points = (catalog.restPoints || []).filter((p) => roleOf(p) !== 'service');
  // Se compara con lo guardado para que la fila no desaparezca del filtro mientras se escribe.
  const hasPrice = (p) => !!saved[p.id] || !!priceFromNote(p.note);
  const list = points
    .filter((p) => (!cat || (cat === '__sin' ? !hasPrice(p) : p.categoryId === cat)) && p.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (catById[a.categoryId]?.sortOrder ?? 99) - (catById[b.categoryId]?.sortOrder ?? 99) || a.sortOrder - b.sortOrder);

  const setPoint = (id, key, value) => { setDirty(true); setPrices((all) => ({ ...all, [id]: { min: '', max: '', ...all[id], [key]: value } })); };
  const setExtra = (id, patch) => { setDirty(true); setExtras((all) => all.map((x) => (x.id === id ? { ...x, ...patch } : x))); };

  const save = () => {
    // Un solo valor sirve de mínimo y máximo; los dos vacíos = volver al precio de referencia.
    const clean = {};
    Object.entries(prices).forEach(([id, v]) => {
      if (!filled(v?.min) && !filled(v?.max)) return;
      const a = Number(filled(v.min) ? v.min : v.max);
      const b = Number(filled(v.max) ? v.max : v.min);
      clean[id] = { min: Math.min(a, b), max: Math.max(a, b) };
    });
    const costs = extras.filter((x) => x.name.trim()).map((x) => ({ ...x, name: x.name.trim(), amount: Number(x.amount) || 0 }));
    run(async () => { await setSetting('point_prices', clean); await setSetting('plan_extras', costs); }, 'Precios guardados', () => { setPrices(clean); setExtras(costs); setDirty(false); });
  };

  return (
    <>
      <p className="hint">Con estos precios la app calcula cuánto gastará el cliente en su itinerario. Escríbelos en pesos colombianos y <b>por persona</b>. Si un lugar es gratis, escribe 0. En gris ves el rango que ya trae la nota de Google Maps: se usa mientras no escribas otro.</p>
      <div className="adm-card form">
        <h3 className="block-title">Gastos generales del viaje</h3>
        <p className="hint">Se suman al total del itinerario. Con valor 0 no se le muestran al cliente.</p>
        {extras.map((x) => (
          <div key={x.id} className="extra-row">
            <input value={x.name} maxLength={60} onChange={(event) => setExtra(x.id, { name: event.target.value })} placeholder="Nombre del gasto" aria-label="Nombre del gasto" />
            <MoneyInput value={x.amount || ''} onChange={(amount) => setExtra(x.id, { amount })} placeholder="0" label={`Valor de ${x.name}`} />
            <select value={x.per} onChange={(event) => setExtra(x.id, { per: event.target.value })} aria-label={`Frecuencia de ${x.name}`}><option value="dia">por día</option><option value="viaje">una vez</option></select>
            <select value={x.scope} onChange={(event) => setExtra(x.id, { scope: event.target.value })} aria-label={`Cobro de ${x.name}`}><option value="grupo">por grupo</option><option value="persona">por persona</option></select>
            <button type="button" className="icon-btn soft" onClick={() => { setDirty(true); setExtras((all) => all.filter((y) => y.id !== x.id)); }} aria-label={`Quitar ${x.name}`}><Trash2 size={16} /></button>
          </div>
        ))}
        <button type="button" className="btn btn-light btn-sm" onClick={() => setExtras((all) => [...all, { id: uid(), name: '', amount: 0, per: 'dia', scope: 'grupo' }])}><Plus size={16} /> Agregar gasto</button>
      </div>

      <h3 className="block-title">Precio por lugar</h3>
      <label className="search-pill on-light"><Search size={20} /><input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Buscar lugar" aria-label="Buscar lugar" /></label>
      <label className="field"><span>Mostrar</span>
        <select value={cat} onChange={(event) => setCat(event.target.value)}>
          <option value="">Todos ({points.length})</option>
          <option value="__sin">Sin precio ({points.filter((p) => !hasPrice(p)).length})</option>
          {cats.filter((c) => points.some((p) => p.categoryId === c.id)).map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
        </select>
      </label>
      <div className="adm-card list-card">
        {list.map((p) => {
          const ref = priceFromNote(p.note);
          return (
            <div key={p.id} className="price-row">
              <div><b>{catById[p.categoryId]?.emoji} {placeName(p)}</b><small className="muted">{ref ? `Referencia: ${formatRange(ref)}` : 'Sin precio de referencia'}</small></div>
              <MoneyInput value={prices[p.id]?.min} onChange={(v) => setPoint(p.id, 'min', v)} placeholder={ref ? show(ref.min) : 'desde'} label={`Precio desde, ${placeName(p)}`} />
              <MoneyInput value={prices[p.id]?.max} onChange={(v) => setPoint(p.id, 'max', v)} placeholder={ref ? show(ref.max) : 'hasta'} label={`Precio hasta, ${placeName(p)}`} />
            </div>
          );
        })}
        {!list.length && <p className="muted center">Sin resultados</p>}
      </div>
      <div className="price-save"><button className="btn btn-primary full big" disabled={busy || !dirty} onClick={save}>{busy ? 'Guardando…' : 'Guardar precios'}</button></div>
    </>
  );
}
