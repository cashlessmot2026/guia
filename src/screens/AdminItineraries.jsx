import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { useApp } from '../context.js';
import { go } from '../lib/router.js';
import { sized } from '../lib/geo.js';
import { deleteRow, reorderRows, saveItineraryFull } from '../lib/api.js';
import { Sheet, Toggle } from '../components/ui.jsx';
import { I18nFields, ImageInput, useSaver } from './AdminContent.jsx';

const COLORS = [['blue', 'Azul'], ['yellow', 'Amarillo'], ['green', 'Verde'], ['orange', 'Naranja'], ['pink', 'Rosado'], ['violet', 'Violeta'], ['teal', 'Turquesa']];
const KINDS = [['lugar', 'Lugares'], ['punto', 'Mapa de descanso'], ['aliado', 'Negocios aliados']];
const KIND_LABEL = { lugar: 'Lugar', punto: 'Punto del mapa', aliado: 'Aliado' };
const byOrder = (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
const slugify = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32);
const newId = (title) => `${slugify(title) || 'itinerario'}-${Math.random().toString(36).slice(2, 6)}`;

// Pestaña "Itinerarios" del Dashboard: crear, editar, ordenar y publicar
// itinerarios en la portada para que el turista elija el que más le guste.
export default function ItinerariesManager() {
  const { catalog } = useApp();
  const [editing, setEditing] = useState(null);
  const [busy, run] = useSaver();
  const list = [...(catalog.itinerariesAll || catalog.itineraries || [])].sort(byOrder);
  const published = list.filter((it) => it.active !== false);
  const onLanding = published.filter((it) => it.featured);

  const quickSave = (it, patch, message) => run(() => saveItineraryFull({ ...it, ...patch }), message);
  const move = (index, delta) => {
    const ids = list.map((x) => x.id);
    const target = index + delta;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    run(() => reorderRows('itineraries', ids), 'Orden actualizado');
  };

  return (
    <div className="adm-body">
      <div className="adm-card">
        <p className="small">Crea itinerarios con lugares, puntos del mapa de descanso y negocios aliados. Los <b>publicados</b> aparecen en Itinerarios
          y los marcados con <Star size={13} /> <b>En la portada</b> salen en la página de inicio para que el turista elija el que más le guste.</p>
        <p className="hint">{published.length} publicados · {onLanding.length} en la portada{onLanding.length === 0 ? ' (si no marcas ninguno, la portada muestra los 3 primeros)' : ''}.</p>
      </div>
      <div className="adm-card list-card">
        {list.map((it, index) => (
          <div key={it.id} className={`adm-row ${it.active === false ? 'is-off' : ''}`}>
            <button className="adm-row-main" onClick={() => setEditing(it)}>
              {it.image ? <img src={sized(it.image, 160)} alt="" /> : <span className="adm-emoji">🧭</span>}
              <div>
                <b>{it.title}</b>
                <small className="muted">{[it.duration, `${it.stops.length} paradas`, it.price].filter(Boolean).join(' · ')}</small>
                <span className="itin-flags">
                  <em className={`itin-flag ${it.active !== false ? 'on' : ''}`}>{it.active !== false ? 'Publicado' : 'Borrador'}</em>
                  {it.featured && <em className="itin-flag star">★ En la portada</em>}
                </span>
              </div>
            </button>
            <button type="button" className={`icon-btn soft ${it.featured ? 'is-on' : ''}`} disabled={busy} onClick={() => quickSave(it, { featured: !it.featured }, it.featured ? 'Quitado de la portada' : 'Ahora sale en la portada')} aria-label="En la portada" title="Mostrar en la portada">
              <Star size={18} fill={it.featured ? '#f5b400' : 'none'} stroke={it.featured ? '#f5b400' : 'currentColor'} />
            </button>
            <Toggle on={it.active !== false} disabled={busy} onChange={(v) => quickSave(it, { active: v }, v ? 'Itinerario publicado' : 'Itinerario oculto (borrador)')} label={`Publicar ${it.title}`} />
            <span className="stop-item-btns">
              <button type="button" className="icon-btn soft" disabled={busy || index === 0} onClick={() => move(index, -1)} aria-label="Subir"><ArrowUp size={15} /></button>
              <button type="button" className="icon-btn soft" disabled={busy || index === list.length - 1} onClick={() => move(index, 1)} aria-label="Bajar"><ArrowDown size={15} /></button>
            </span>
          </div>
        ))}
        {!list.length && <p className="muted center">Aún no hay itinerarios.</p>}
      </div>
      <button className="btn btn-primary full big" onClick={() => setEditing({ ...EMPTY, sortOrder: (list.at(-1)?.sortOrder || 0) + 1 })}><Plus size={22} /> Crear itinerario</button>
      <ItineraryEditor item={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

const EMPTY = { id: '', title: '', subtitle: '', badge: '', badgeIcon: '🧭', color: 'blue', duration: '1 día', description: '', image: '', price: '', rating: '', featured: true, active: true, sortOrder: 100, i18n: {}, stops: [], stopNotes: [] };

function ItineraryEditor({ item, onClose }) {
  const { placesById } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [picking, setPicking] = useState(false);
  const [busy, run] = useSaver();
  const isNew = !item?.id;
  useEffect(() => {
    if (!item) return;
    setForm({ ...EMPTY, ...item, i18n: item.i18n || {}, stops: [...(item.stops || [])], stopNotes: item.stops?.map((_, i) => item.stopNotes?.[i] || '') || [] });
    setPicking(!item.id);
  }, [item]);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });

  const addStop = (id) => setForm((f) => ({ ...f, stops: [...f.stops, id], stopNotes: [...f.stopNotes, ''] }));
  const removeStop = (i) => setForm((f) => ({ ...f, stops: f.stops.filter((_, j) => j !== i), stopNotes: f.stopNotes.filter((_, j) => j !== i) }));
  const moveStop = (i, delta) => setForm((f) => {
    const j = i + delta;
    if (j < 0 || j >= f.stops.length) return f;
    const stops = [...f.stops]; const notes = [...f.stopNotes];
    [stops[i], stops[j]] = [stops[j], stops[i]];
    [notes[i], notes[j]] = [notes[j], notes[i]];
    return { ...f, stops, stopNotes: notes };
  });
  const setNote = (i, text) => setForm((f) => ({ ...f, stopNotes: f.stopNotes.map((n, j) => (j === i ? text : n)) }));

  const submit = (event) => {
    event.preventDefault();
    const data = { ...form, id: form.id || newId(form.title) };
    // Sin foto: usa la de la primera parada que tenga una.
    if (!data.image) data.image = data.stops.map((id) => placesById[id]?.image).find((src) => src && !src.startsWith('data:')) || '';
    run(() => saveItineraryFull(data), isNew ? 'Itinerario creado' : 'Itinerario guardado', onClose);
  };
  const remove = () => {
    if (!window.confirm(`¿Eliminar el itinerario "${form.title}"? Esta acción no se puede deshacer.`)) return;
    run(() => deleteRow('itineraries', form.id), 'Itinerario eliminado', onClose);
  };

  return (
    <Sheet open={!!item} onClose={onClose} title={isNew ? 'Crear itinerario' : 'Editar itinerario'} className="tall">
      <form className="form" onSubmit={submit}>
        <I18nFields form={form} setForm={setForm} fields={[['title', 'Título *'], ['subtitle', 'Subtítulo (ej. Playas y cayos en un día)'], ['badge', 'Etiqueta (ej. Más popular)'], ['description', 'Descripción', 'textarea']]} />
        <div className="field-row">
          <label className="field"><span>Icono de la etiqueta</span><input value={form.badgeIcon || ''} onChange={set('badgeIcon')} maxLength={8} placeholder="⭐" /></label>
          <label className="field"><span>Color de la etiqueta</span>
            <select value={form.color || 'blue'} onChange={set('color')}>{COLORS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
        </div>
        <div className="field-row">
          <label className="field"><span>Duración</span><input value={form.duration || ''} onChange={set('duration')} maxLength={40} placeholder="1 día · Medio día · 3 días" /></label>
          <label className="field"><span>Precio (opcional)</span><input value={form.price || ''} onChange={set('price')} maxLength={60} placeholder="Desde $150.000 COP" /></label>
        </div>
        <div className="field"><span>Foto de portada (vacía = la de la primera parada)</span><ImageInput value={form.image || ''} onChange={(image) => setForm((f) => ({ ...f, image }))} folder="itinerarios" /></div>

        <div className="field"><span>Paradas en orden ({form.stops.length})</span>
          <div className="stop-list">
            {form.stops.map((id, i) => {
              const stop = placesById[id];
              return (
                <div key={`${id}-${i}`} className="stop-item">
                  <span className="tl-num">{i + 1}</span>
                  {stop ? <img src={sized(stop.image, 120)} alt="" /> : <span className="adm-emoji">❔</span>}
                  <div className="stop-item-main">
                    <b>{stop?.name || 'Parada que ya no existe'}</b>
                    <small><em className={`stop-kind ${stop?.stopKind || ''}`}>{KIND_LABEL[stop?.stopKind] || '—'}</em></small>
                    <input value={form.stopNotes[i] || ''} onChange={(event) => setNote(i, event.target.value)} maxLength={200} placeholder="Nota (opcional): 9:00 a. m. · desayuno incluido" />
                  </div>
                  <span className="stop-item-btns">
                    <button type="button" className="icon-btn soft" disabled={i === 0} onClick={() => moveStop(i, -1)} aria-label="Subir"><ArrowUp size={15} /></button>
                    <button type="button" className="icon-btn soft" onClick={() => removeStop(i)} aria-label="Quitar"><X size={15} /></button>
                    <button type="button" className="icon-btn soft" disabled={i === form.stops.length - 1} onClick={() => moveStop(i, 1)} aria-label="Bajar"><ArrowDown size={15} /></button>
                  </span>
                </div>
              );
            })}
            {!form.stops.length && <p className="hint">Aún no hay paradas. Agrega lugares, puntos del mapa o negocios aliados.</p>}
          </div>
          {picking ? <StopPicker selected={form.stops} onAdd={addStop} onClose={() => setPicking(false)} />
            : <button type="button" className="btn btn-light full" onClick={() => setPicking(true)}><Plus size={18} /> Agregar paradas</button>}
        </div>

        <label className="check"><input type="checkbox" checked={form.active !== false} onChange={set('active')} /> Publicado (los turistas lo ven en Itinerarios)</label>
        <label className="check"><input type="checkbox" checked={!!form.featured} onChange={set('featured')} /> Mostrar en la portada para que el turista lo elija</label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : isNew ? 'Crear itinerario' : 'Guardar itinerario'}</button>
        {!isNew && <button type="button" className="btn btn-light full" onClick={() => { onClose(); go(`itinerario/${form.id}`); }}><Eye size={17} /> Ver como turista</button>}
        {!isNew && <button type="button" className="btn btn-ghost full danger" onClick={remove} disabled={busy}><Trash2 size={17} /> Eliminar itinerario</button>}
      </form>
    </Sheet>
  );
}

function StopPicker({ selected, onAdd, onClose }) {
  const { placesById } = useApp();
  const [kind, setKind] = useState('lugar');
  const [q, setQ] = useState('');
  const all = useMemo(() => Object.values(placesById), [placesById]);
  const needle = q.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const list = all
    .filter((p) => p.stopKind === kind)
    .filter((p) => !needle || `${p.name} ${p.area || ''} ${p.group || ''}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(needle))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  return (
    <div className="adm-card">
      <div className="seg">
        {KINDS.map(([id, label]) => <button type="button" key={id} className={kind === id ? 'active' : ''} onClick={() => setKind(id)}>{label}</button>)}
      </div>
      <label className="search-pill on-light"><Search size={18} /><input value={q} onChange={(event) => setQ(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()} placeholder="Buscar por nombre" /></label>
      <div className="stop-picker-list">
        {list.map((p) => {
          const count = selected.filter((id) => id === p.id).length;
          return (
            <button type="button" key={p.id} className={`stop-pick ${count ? 'is-on' : ''}`} onClick={() => onAdd(p.id)}>
              <img src={sized(p.image, 120)} alt="" loading="lazy" />
              <div><b>{p.name}</b><small>{p.area || p.group}</small></div>
              <span className="pick-mark">{count ? `✓${count > 1 ? count : ''}` : <Plus size={16} />}</span>
            </button>
          );
        })}
        {!list.length && <p className="muted center small">Sin resultados.</p>}
      </div>
      <button type="button" className="btn btn-ghost full" onClick={onClose}>Listo</button>
    </div>
  );
}
