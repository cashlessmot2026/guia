import { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Info, LocateFixed, Navigation, Phone, Search, X } from 'lucide-react';
import { useApp } from '../context.js';
import { distanceKm, formatKm, telUrl } from '../lib/geo.js';
import { PlannerBanner } from '../components/MyPlans.jsx';
import PointsMap from '../components/PointsMap.jsx';
import { EmptyState, PageHeader } from '../components/ui.jsx';
import { RichText } from './Section.jsx';
import { restIcon } from '../lib/siteMedia.js';

const normalize = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const coordDirections = (p) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
const coordSearch = (p) => `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;

function CatIcon({ emoji, icon }) {
  return icon ? <img className="pill-icon" src={icon} alt="" /> : emoji;
}

export default function RestMap({ query }) {
  const { catalog, t, tr, notify } = useApp();
  const [q, setQ] = useState(query.get('q') || '');
  const [cat, setCat] = useState(query.get('cat') || 'todo');
  const [activeId, setActiveId] = useState(null);
  const [userPos, setUserPos] = useState(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const mapRef = useRef(null);

  const page = (catalog.sections || []).find((s) => s.id === 'descanso' && s.active !== false);
  const categories = (catalog.restCategories || []).filter((c) => c.active !== false).sort((a, b) => a.sortOrder - b.sortOrder);
  const catById = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);

  const term = normalize(q.trim());
  const points = useMemo(() => (catalog.restPoints || [])
    .filter((p) => p.active !== false && p.lat != null && p.lng != null && (!p.categoryId || catById[p.categoryId]))
    .map((p) => {
      const c = catById[p.categoryId];
      return { ...p, emoji: c?.emoji || '📍', icon: restIcon(catalog.settings, p.id, p.categoryId), color: c?.color || '#1668f0', catName: c ? tr(c, 'name') : '', km: distanceKm(userPos, p) };
    })
    .filter((p) => (cat === 'todo' || p.categoryId === cat) && (!term || normalize(`${p.name} ${tr(p, 'note')} ${p.note} ${p.catName}`).includes(term)))
    .sort((a, b) => (a.km != null && b.km != null ? a.km - b.km : (catById[a.categoryId]?.sortOrder ?? 99) - (catById[b.categoryId]?.sortOrder ?? 99) || a.sortOrder - b.sortOrder)),
  [catalog.restPoints, catalog.settings, catById, cat, term, userPos, tr]);

  const active = points.find((p) => p.id === activeId);
  const select = (p) => {
    setActiveId(p.id);
    mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const locate = () => {
    if (!navigator.geolocation) { notify(t('Tu dispositivo no permite la ubicación')); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => notify(t('No pudimos obtener tu ubicación. Revisa los permisos.')),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 },
    );
  };
  const info = page ? tr(page, 'body') : '';

  return (
    <div className="screen rest-screen">
      <PageHeader title={page ? tr(page, 'title') : t('¿Necesitas un descanso?')} />
      <div className="pad">
        <label className="search-pill on-light">
          <Search size={20} />
          <input value={q} onChange={(event) => setQ(event.target.value)} placeholder={t('Buscar restaurantes, bares, gasolineras...')} aria-label={t('Buscar')} />
          {q && <button type="button" className="icon-btn tiny" onClick={() => setQ('')} aria-label={t('Cerrar')}><X size={16} /></button>}
        </label>
      </div>
      <div className="pills">
        <button className={cat === 'todo' ? 'selected' : ''} onClick={() => setCat('todo')}>{t('Todos')}</button>
        {categories.map((c) => <button key={c.id} className={cat === c.id ? 'selected' : ''} onClick={() => { setCat(c.id); setActiveId(null); }}><CatIcon emoji={c.emoji} icon={restIcon(catalog.settings, null, c.id)} /> {tr(c, 'name')}</button>)}
      </div>

      <div className="map-frame" ref={mapRef}>
        <PointsMap points={points} activeId={activeId} userPos={userPos} onSelect={(p) => setActiveId(p.id)} layerLabel={t('Mapa')} />
        <button className="map-near-btn" onClick={locate}><LocateFixed size={17} /> {t('Cerca de mí')}</button>
      </div>

      {active && (
        <div className="rest-card card-pop">
          <span className="rest-card-emoji" style={{ '--c': active.color }}>{active.icon ? <img src={active.icon} alt="" /> : active.emoji}</span>
          <div className="rest-card-copy">
            <b>{active.name}</b>
            <small>{active.catName}{active.km != null ? ` · ${formatKm(active.km)}` : ''}</small>
            {(tr(active, 'note') || active.note) && <p>{tr(active, 'note') || active.note}</p>}
          </div>
          <button className="icon-btn soft" onClick={() => setActiveId(null)} aria-label={t('Cerrar')}><X size={18} /></button>
          <div className="rest-card-actions">
            <a className="btn btn-primary btn-sm" href={coordDirections(active)} target="_blank" rel="noopener noreferrer"><Navigation size={16} /> {t('Cómo llegar')}</a>
            <a className="btn btn-light btn-sm" href={coordSearch(active)} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> {t('Ver en Google Maps')}</a>
            {active.phone && <a className="btn btn-light btn-sm" href={telUrl(active.phone)}><Phone size={16} /> {t('Llamar')}</a>}
          </div>
        </div>
      )}

      {info && (
        <div className="rest-info">
          <button className="rest-info-head" onClick={() => setInfoOpen(!infoOpen)}><Info size={19} /> <b>{t('Información importante')}</b>{infoOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</button>
          {infoOpen && <RichText text={info} />}
        </div>
      )}

      <PlannerBanner />

      <h3 className="block-title pad-x">{t('{n} lugares', { n: points.length })}</h3>
      <div className="row-list">
        {points.map((p) => (
          <button key={p.id} className={`row-card rest-row ${p.id === activeId ? 'is-active' : ''}`} onClick={() => select(p)}>
            <span className="rest-row-emoji" style={{ '--c': p.color }}>{p.icon ? <img src={p.icon} alt="" loading="lazy" /> : p.emoji}</span>
            <div><b>{p.name}</b><small>{p.catName}{p.km != null ? ` · ${formatKm(p.km)}` : ''}{(tr(p, 'note') || p.note) ? ` · ${tr(p, 'note') || p.note}` : ''}</small></div>
          </button>
        ))}
      </div>
      {!points.length && <EmptyState emoji="🔎" title={t('Sin resultados')} text={t('Prueba con otra palabra o categoría.')} />}
    </div>
  );
}
