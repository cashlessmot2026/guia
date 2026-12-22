import { useMemo, useState } from 'react';
import { Check, ChevronRight, Clock, MapPin, Plus, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useApp } from '../context.js';
import { go } from '../lib/router.js';
import { sized } from '../lib/geo.js';
import { MyPlans, PlannerBanner } from '../components/MyPlans.jsx';
import { EmptyState, PageHeader, Rating } from '../components/ui.jsx';
import { stopLink } from '../lib/stops.js';

export function Itineraries() {
  const { catalog, plans, t } = useApp();
  const [showFilters, setShowFilters] = useState(false);
  const [filter, setFilter] = useState('todos');
  const badges = useMemo(() => ['todos', ...new Set(catalog.itineraries.map((it) => it.badge))], [catalog.itineraries]);
  const list = filter === 'todos' ? catalog.itineraries : catalog.itineraries.filter((it) => it.badge === filter);

  return (
    <div className="screen with-fab">
      <PageHeader title={t('Itinerarios')} right={<button className={`icon-btn ${showFilters ? 'is-on' : ''}`} onClick={() => setShowFilters(!showFilters)} aria-label={t('Filtrar')}><SlidersHorizontal size={23} /></button>} />
      {plans.length ? <MyPlans /> : <PlannerBanner />}
      <p className="screen-lead">{t('Planes creados para ti')}</p>
      {showFilters && <div className="pills">{badges.map((b) => <button key={b} className={filter === b ? 'selected' : ''} onClick={() => setFilter(b)}>{b === 'todos' ? t('Todos') : b}</button>)}</div>}
      <div className="itin-list">
        {list.map((it) => <ItineraryCard key={it.id} item={it} />)}
      </div>
      <button className="fab-pill" onClick={() => go('plan')}><Sparkles size={20} fill="#ffe27a" stroke="#ffe27a" /> {t('Crear mi itinerario')}</button>
    </div>
  );
}

export function ItineraryCard({ item }) {
  const { t, tr } = useApp();
  return (
    <button className="itin-card" onClick={() => go(`itinerario/${item.id}`)} style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,22,62,.8)), url(${sized(item.image, 900)})` }}>
      {item.badge && <span className={`badge badge-${item.color || 'blue'}`}>{item.badgeIcon} {tr(item, 'badge')}</span>}
      {item.price && <span className="itin-price">{item.price}</span>}
      <span className="itin-copy">
        <b>{tr(item, 'title')}</b>
        <small><Clock size={15} strokeWidth={2.4} /> {item.duration ? `${item.duration} • ` : ''}{t('{n} paradas', { n: item.stops.length })}</small>
      </span>
      <span className="round-arrow"><ChevronRight size={22} strokeWidth={2.8} /></span>
    </button>
  );
}

export function ItineraryDetail({ id }) {
  const { catalog, placesById, startItinerary, t, tr } = useApp();
  const item = catalog.itineraries.find((it) => it.id === id) || (catalog.itinerariesAll || []).find((it) => it.id === id);
  if (!item) return <div className="screen"><PageHeader title={t('Itinerario')} /><EmptyState emoji="🧭" title={t('Itinerario no encontrado')} text={t('Puede que haya sido retirado.')} action={t('Ver itinerarios')} onAction={() => go('itinerarios')} /></div>;
  const stops = item.stops.map((sid, i) => placesById[sid] && { ...placesById[sid], note: item.stopNotes?.[i] || '' }).filter(Boolean);
  return (
    <div className="screen detail with-cta">
      <div className="detail-hero" style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.25), rgba(0,0,0,0) 30%, rgba(0,20,60,.55)), url(${sized(item.image, 1000)})` }}>
        <PageHeader title="" transparent />
        {item.badge && <span className={`badge badge-${item.color || 'blue'} hero-badge`}>{item.badgeIcon} {tr(item, 'badge')}</span>}
      </div>
      <div className="detail-body">
        {item.active === false && <p className="form-error">{t('Borrador: los turistas aún no ven este itinerario.')}</p>}
        <h1 className="detail-title">{tr(item, 'title')}</h1>
        <p className="detail-sub">{tr(item, 'subtitle')}</p>
        <div className="meta-row">{item.duration && <span><Clock size={16} /> {item.duration}</span>}<span><MapPin size={16} /> {t('{n} paradas', { n: stops.length })}</span><Rating value={item.rating} /></div>
        {item.price && <p className="offer-price-big">{item.price}</p>}
        <p className="detail-text pre-line">{tr(item, 'description')}</p>
        <h3 className="block-title">{t('Paradas del recorrido')}</h3>
        <ol className="timeline">
          {stops.map((p, index) => (
            <li key={`${p.id}-${index}`} onClick={() => go(stopLink(p))}>
              <span className="tl-num">{index + 1}</span>
              <img src={sized(p.image, 200)} alt="" loading="lazy" />
              <div><b>{p.name}</b><small>{[p.area, p.duration].filter(Boolean).join(' · ')}</small>{p.note && <small className="tl-note">{p.note}</small>}</div>
              <ChevronRight size={18} className="muted-icon" />
            </li>
          ))}
        </ol>
        <button className="btn btn-light full" onClick={() => go(`crear?from=${item.id}`)}>{t('Personalizar paradas')}</button>
      </div>
      <div className="cta-bar"><button className="btn btn-primary full" onClick={() => startItinerary(item)}>{t('Elegir este itinerario')} <ChevronRight size={20} /></button></div>
    </div>
  );
}

export function CustomBuilder({ fromId }) {
  const { catalog, startCustom, t } = useApp();
  const preset = catalog.itineraries.find((it) => it.id === fromId);
  const [title, setTitle] = useState(preset ? `${preset.title} ${t('(personalizado)')}` : t('Mi ruta personalizada'));
  const [selected, setSelected] = useState(preset ? preset.stops : []);
  const [cat, setCat] = useState('todo');
  const toggle = (id) => setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const places = cat === 'todo' ? catalog.places : catalog.places.filter((p) => p.categoryId === cat);
  const usedCats = catalog.categories.filter((c) => catalog.places.some((p) => p.categoryId === c.id));

  return (
    <div className="screen with-cta">
      <PageHeader title={t('Crear mi itinerario')} />
      <div className="pad">
        <label className="field"><span>{t('Nombre de tu ruta')}</span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={60} /></label>
        <p className="muted">{t('Toca los lugares en el orden en que quieres visitarlos.')}</p>
      </div>
      <div className="pills">
        <button className={cat === 'todo' ? 'selected' : ''} onClick={() => setCat('todo')}>{t('Todos')}</button>
        {usedCats.map((c) => <button key={c.id} className={cat === c.id ? 'selected' : ''} onClick={() => setCat(c.id)}>{c.emoji} {t(c.name)}</button>)}
      </div>
      <div className="pick-list">
        {places.map((p) => {
          const order = selected.indexOf(p.id);
          return (
            <button key={p.id} className={`pick ${order >= 0 ? 'is-on' : ''}`} onClick={() => toggle(p.id)}>
              <img src={sized(p.image, 200)} alt="" loading="lazy" />
              <div><b>{p.name}</b><small>{p.group} · {p.area}</small></div>
              <span className="pick-mark">{order >= 0 ? order + 1 : <Plus size={18} />}</span>
            </button>
          );
        })}
      </div>
      <div className="cta-bar">
        <button className="btn btn-primary full" disabled={!selected.length} onClick={() => startCustom(title.trim() || t('Mi ruta personalizada'), selected)}>
          <Check size={20} /> {t('Crear ruta ({n})', { n: selected.length })}
        </button>
      </div>
    </div>
  );
}
