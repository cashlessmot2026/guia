import { useMemo, useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import { useApp } from '../context.js';
import { formatRange, placeName, priceOf } from '../lib/planner.js';

const fold = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Lista de los lugares del mapa "¿Necesitas un descanso?" para elegir varios.
// `tagOf(id)` devuelve un aviso corto opcional (por ejemplo "Día 2").
export default function PlacePicker({ points, categories, selected, onToggle, tagOf }) {
  const { catalog, t, tr } = useApp();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('todo');
  const catById = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);
  const term = fold(q.trim());
  const list = points.filter((p) => (cat === 'todo' || p.categoryId === cat) && (!term || fold(`${p.name} ${p.note} ${tr(catById[p.categoryId], 'name')}`).includes(term)));
  return (
    <div className="picker-box">
      <label className="search-pill on-light"><Search size={20} /><input value={q} onChange={(event) => setQ(event.target.value)} placeholder={t('Buscar')} aria-label={t('Buscar')} /></label>
      <div className="pills flush">
        <button type="button" className={cat === 'todo' ? 'selected' : ''} onClick={() => setCat('todo')}>{t('Todos')} ({points.length})</button>
        {categories.map((c) => <button type="button" key={c.id} className={cat === c.id ? 'selected' : ''} onClick={() => setCat(c.id)}>{c.emoji} {tr(c, 'name')}</button>)}
      </div>
      <div className="picker-list">
        {list.map((p) => {
          const on = selected.includes(p.id);
          const price = priceOf(p, catalog.settings.point_prices);
          const tag = tagOf?.(p.id);
          return (
            <button type="button" key={p.id} className={`pick ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => onToggle(p)}>
              <span className="pick-emoji">{catById[p.categoryId]?.emoji || '📍'}</span>
              <div><b>{placeName(p)}</b><small>{tr(catById[p.categoryId], 'name')}{price ? ` · ${price.max ? formatRange(price) : t('Gratis')}` : ''}{tag ? ` · ${tag}` : ''}</small></div>
              <span className="pick-mark">{on ? <Check size={18} /> : <Plus size={18} />}</span>
            </button>
          );
        })}
        {!list.length && <p className="muted center">{t('Sin resultados')}</p>}
      </div>
    </div>
  );
}
