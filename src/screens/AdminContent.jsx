import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Crosshair, EyeOff, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useApp } from '../context.js';
import { sized } from '../lib/geo.js';
import { LANGS } from '../lib/i18n.js';
import { deleteRow, reorderRows, saveBanner, saveRestCategory, saveRestPoint, saveSection, setSetting, uploadImage } from '../lib/api.js';
import { LocationPicker } from '../components/PointsMap.jsx';
import { Sheet } from '../components/ui.jsx';
import { cardImage, cardImageKey, cartelImage } from '../components/LandingCards.jsx';
import { childrenOf } from '../lib/sections.js';

const byOrder = (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
const slugify = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const TONES = [['yellow', 'Amarillo'], ['blue', 'Azul'], ['white', 'Blanco']];
const LINKS = [
  ['', 'Sin enlace (muestra el contenido)'], ['descanso', 'Mapa ¿Necesitas un descanso?'], ['explorar', 'Explorar lugares'], ['itinerarios', 'Itinerarios'],
  ['negocios', 'Negocios aliados'], ['mapa', 'Mi Ruta'], ['viaje', 'Mi Viaje'],
];

function NeedsSql() {
  const { catalog } = useApp();
  if (catalog.contentSource === 'supabase') return null;
  return (
    <div className="adm-card form-error">
      Las tablas nuevas aún no existen en Supabase: estás viendo el contenido de ejemplo y no se podrá guardar.
      Ejecuta el archivo <code>supabase/livingsai.sql</code> en el SQL Editor de Supabase y luego toca “Actualizar datos”.
    </div>
  );
}

function useSaver() {
  const { reload, notify } = useApp();
  const [busy, setBusy] = useState(false);
  const run = async (fn, okMessage, onDone) => {
    setBusy(true);
    try { await fn(); await reload(); notify(okMessage); onDone?.(); }
    catch (error) { notify(`No se pudo guardar: ${error.message}`); }
    setBusy(false);
  };
  return [busy, run];
}

// ---------- Campos reutilizables ----------
export function ImageInput({ value, onChange, folder = 'contenido', preview = '' }) {
  const { notify } = useApp();
  const [uploading, setUploading] = useState(false);
  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { notify('La imagen debe pesar menos de 5 MB'); return; }
    setUploading(true);
    try { onChange(await uploadImage(file, folder)); } catch (error) { notify(`Error al subir: ${error.message}`); }
    setUploading(false);
  };
  return (
    <div className="image-field">
      {value || preview ? <img src={sized(value || preview, 300)} alt="" /> : <div className="img-placeholder">Sin imagen</div>}
      <div>
        <label className="btn btn-light btn-sm"><Upload size={16} /> {uploading ? 'Subiendo…' : 'Subir foto'}<input type="file" accept="image/*" hidden onChange={upload} /></label>
        <input value={value || ''} onChange={(event) => onChange(event.target.value)} placeholder="o pega una URL" />
      </div>
    </div>
  );
}

// Campos traducibles: en "Español" se editan los campos base; en otro idioma, form.i18n[idioma].
function I18nFields({ form, setForm, fields }) {
  const [lang, setLang] = useState('es');
  const value = (field) => (lang === 'es' ? form[field] : form.i18n?.[lang]?.[field]) || '';
  const set = (field) => (event) => {
    const text = event.target.value;
    if (lang === 'es') setForm((f) => ({ ...f, [field]: text }));
    else setForm((f) => ({ ...f, i18n: { ...(f.i18n || {}), [lang]: { ...(f.i18n?.[lang] || {}), [field]: text } } }));
  };
  const hasText = (code) => code === 'es' || fields.some(([field]) => form.i18n?.[code]?.[field]);
  return (
    <div className="form">
      <div className="lang-tabs">
        {LANGS.map((l) => <button type="button" key={l.code} className={`${lang === l.code ? 'active' : ''} ${hasText(l.code) ? 'has-text' : ''}`} onClick={() => setLang(l.code)}>{l.flag} {l.code.toUpperCase()}</button>)}
      </div>
      {lang !== 'es' && <p className="hint">Si dejas un campo vacío se mostrará en inglés (o en español si tampoco hay inglés).</p>}
      {fields.map(([field, label, type]) => (
        <label key={field} className="field"><span>{label}{lang !== 'es' ? ` (${lang.toUpperCase()})` : ''}</span>
          {type === 'textarea'
            ? <textarea rows="7" value={value(field)} onChange={set(field)} maxLength={6000} />
            : <input value={value(field)} onChange={set(field)} maxLength={160} required={lang === 'es' && field === fields[0][0]} />}
        </label>
      ))}
    </div>
  );
}

function LinkField({ value, onChange, sections }) {
  const known = LINKS.some(([v]) => v === (value || '')) || (value || '').startsWith('seccion/');
  const [custom, setCustom] = useState(!known);
  const options = [...LINKS, ...sections.filter((s) => s.kind !== 'page').map((s) => [`seccion/${s.id}`, `Tarjeta: ${s.title}`])];
  return (
    <div className="field"><span>Al tocar, abrir…</span>
      {!custom ? (
        <select value={value || ''} onChange={(event) => { if (event.target.value === '__custom') setCustom(true); else onChange(event.target.value); }}>
          {options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
          <option value="__custom">Otro enlace (escribir)…</option>
        </select>
      ) : (
        <input value={value || ''} onChange={(event) => onChange(event.target.value)} placeholder="https://… o descanso?cat=bares" />
      )}
      {custom && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCustom(false)}>Elegir de la lista</button>}
    </div>
  );
}

function MoveButtons({ list, index, table }) {
  const [busy, run] = useSaver();
  const move = (delta) => {
    const ids = list.map((x) => x.id);
    const target = index + delta;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    run(() => reorderRows(table, ids), 'Orden actualizado');
  };
  return (
    <>
      <button type="button" className="icon-btn soft" disabled={busy || index === 0} onClick={() => move(-1)} aria-label="Subir"><ArrowUp size={16} /></button>
      <button type="button" className="icon-btn soft" disabled={busy || index === list.length - 1} onClick={() => move(1)} aria-label="Bajar"><ArrowDown size={16} /></button>
    </>
  );
}

// ---------- Contenido: menú, banners y portada ----------
export function ContentAdmin() {
  const [tab, setTab] = useState('menu');
  return (
    <>
      <div className="seg four">
        {[['menu', 'Menú'], ['tarjetas', 'Tarjetas'], ['banners', 'Banners'], ['portada', 'Portada']].map(([id, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <div className="adm-body">
        <NeedsSql />
        {tab === 'menu' && <SectionsAdmin />}
        {tab === 'banners' && <BannersAdmin />}
        {tab === 'tarjetas' && <CardsAdmin />}
        {tab === 'portada' && <CoverAdmin />}
      </div>
    </>
  );
}

function SectionsAdmin() {
  const { catalog } = useApp();
  const sections = catalog.sections || [];
  const [editing, setEditing] = useState(null);
  const rows = [];
  const walk = (parentId, depth) => {
    const kids = sections.filter((s) => (s.parentId || null) === parentId && s.kind !== 'page').sort(byOrder);
    kids.forEach((s, i) => { rows.push({ s, depth, siblings: kids, index: i }); walk(s.id, depth + 1); });
  };
  walk(null, 0);
  const pages = sections.filter((s) => s.kind === 'page');

  return (
    <>
      <p className="hint">Las tarjetas sin “padre” aparecen en Inicio. Una tarjeta abre su texto y sus sub-tarjetas, o va directo a su enlace si no tiene texto.</p>
      <div className="adm-card list-card adm-tree">
        {rows.map(({ s, depth, siblings, index }) => (
          <div key={s.id} className={`adm-row ${s.active ? '' : 'is-off'}`} style={{ '--depth': depth }}>
            <span className="adm-emoji">{s.emoji}</span>
            <div><b>{s.title}</b><small className="muted">{s.link ? `→ ${s.link}` : s.body ? 'Con texto' : ''}{!s.active ? ' · Oculta' : ''}</small></div>
            <div className="adm-actions">
              <MoveButtons list={siblings} index={index} table="sections" />
              <button type="button" className="icon-btn soft" onClick={() => setEditing(s)} aria-label="Editar"><Pencil size={16} /></button>
            </div>
          </div>
        ))}
        {!rows.length && <p className="muted center">Aún no hay tarjetas.</p>}
      </div>
      <button className="btn btn-primary full big" onClick={() => setEditing({ parentId: null })}><Plus size={22} /> Agregar tarjeta</button>
      {pages.length > 0 && <>
        <h3 className="block-title">Páginas especiales</h3>
        <div className="adm-card list-card">
          {pages.map((s) => (
            <button key={s.id} className="adm-row adm-row-main" onClick={() => setEditing(s)}>
              <span className="adm-emoji">{s.emoji}</span>
              <div><b>{s.title}</b><small className="muted">Texto de información del mapa de descanso</small></div>
              <Pencil size={18} className="muted-icon" />
            </button>
          ))}
        </div>
      </>}
      <SectionForm section={editing} sections={sections} onClose={() => setEditing(null)} />
    </>
  );
}

const EMPTY_SECTION = { id: '', parentId: null, kind: 'tile', title: '', subtitle: '', body: '', emoji: '⭐', tone: 'yellow', image: '', link: '', sortOrder: 0, active: true, i18n: {} };

function SectionForm({ section, sections, onClose }) {
  const [form, setForm] = useState(EMPTY_SECTION);
  const [busy, run] = useSaver();
  const isNew = !section?.id;
  useEffect(() => {
    if (!section) return;
    const siblings = sections.filter((s) => (s.parentId || null) === (section.parentId || null));
    setForm(section.id ? { ...EMPTY_SECTION, ...section, i18n: section.i18n || {} } : { ...EMPTY_SECTION, parentId: section.parentId || null, sortOrder: siblings.length + 1 });
  }, [section]);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });
  // Evita elegir como padre a la misma tarjeta o a una de sus hijas.
  const descendants = useMemo(() => {
    const out = new Set([form.id]);
    let grew = true;
    while (grew) { grew = false; sections.forEach((s) => { if (out.has(s.parentId) && !out.has(s.id)) { out.add(s.id); grew = true; } }); }
    return out;
  }, [form.id, sections]);
  const parents = sections.filter((s) => s.kind !== 'page' && (isNew || !descendants.has(s.id)));

  const submit = (event) => {
    event.preventDefault();
    const id = isNew ? (slugify(form.id) || slugify(form.title) || `seccion-${Date.now()}`) : form.id;
    if (isNew && sections.some((s) => s.id === id)) { alert(`Ya existe una tarjeta con el identificador "${id}". Cambia el identificador.`); return; }
    run(() => saveSection({ ...form, id }, isNew), isNew ? 'Tarjeta agregada' : 'Tarjeta actualizada', onClose);
  };
  const remove = () => {
    const kids = sections.filter((s) => s.parentId === form.id).length;
    if (!window.confirm(`¿Eliminar "${form.title}"${kids ? ` y sus ${kids} sub-tarjeta(s)` : ''}? Esta acción no se puede deshacer.`)) return;
    run(() => deleteRow('sections', form.id), 'Tarjeta eliminada', onClose);
  };

  return (
    <Sheet open={!!section} onClose={onClose} title={isNew ? 'Agregar tarjeta' : 'Editar tarjeta'} className="tall">
      <form className="form" onSubmit={submit}>
        <I18nFields form={form} setForm={setForm} fields={[['title', 'Título *'], ['subtitle', 'Subtítulo'], ['body', 'Texto (deja una línea en blanco entre párrafos)', 'textarea']]} />
        {form.kind !== 'page' && <>
          <div className="field-row">
            <label className="field"><span>Emoji / icono</span><input value={form.emoji || ''} onChange={set('emoji')} maxLength={8} /></label>
            <label className="field"><span>Dentro de…</span>
              <select value={form.parentId || ''} onChange={(event) => setForm({ ...form, parentId: event.target.value || null })}>
                <option value="">Inicio (menú principal)</option>
                {parents.map((s) => <option key={s.id} value={s.id}>{s.emoji} {s.title}</option>)}
              </select>
            </label>
          </div>
          <div className="field"><span>Color de la tarjeta</span>
            <div className="tone-options">{TONES.map(([id, label]) => <button type="button" key={id} className={`tone-${id} ${form.tone === id ? 'selected' : ''}`} onClick={() => setForm({ ...form, tone: id })}>{label}</button>)}</div>
          </div>
          <LinkField value={form.link} onChange={(link) => setForm({ ...form, link })} sections={sections.filter((s) => s.id !== form.id)} />
        </>}
        <div className="field"><span>Imagen de portada</span><ImageInput value={form.image} onChange={(image) => setForm({ ...form, image })} /></div>
        {isNew && <label className="field"><span>Identificador (opcional, para enlaces)</span><input value={form.id} onChange={set('id')} placeholder={slugify(form.title) || 'mi-tarjeta'} /></label>}
        <label className="check"><input type="checkbox" checked={!!form.active} onChange={set('active')} /> Publicada (visible para turistas)</label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
        {!isNew && form.kind !== 'page' && <button type="button" className="btn btn-ghost full danger" onClick={remove} disabled={busy}><Trash2 size={17} /> Eliminar tarjeta</button>}
      </form>
    </Sheet>
  );
}

function BannersAdmin() {
  const { catalog } = useApp();
  const banners = [...(catalog.banners || [])].sort(byOrder);
  const [editing, setEditing] = useState(null);
  return (
    <>
      <p className="hint">Los banners activos rotan en Inicio, debajo de “¿Necesitas un descanso?”.</p>
      <div className="adm-card list-card">
        {banners.map((b, i) => (
          <div key={b.id} className={`adm-row ${b.active ? '' : 'is-off'}`}>
            {b.image ? <img src={sized(b.image, 160)} alt="" /> : <span className="adm-emoji">🖼️</span>}
            <div><b>{b.title}</b><small className="muted">{b.link ? `→ ${b.link}` : 'Sin enlace'}{!b.active ? ' · Oculto' : ''}</small></div>
            <div className="adm-actions">
              <MoveButtons list={banners} index={i} table="banners" />
              <button type="button" className="icon-btn soft" onClick={() => setEditing(b)} aria-label="Editar"><Pencil size={16} /></button>
            </div>
          </div>
        ))}
        {!banners.length && <p className="muted center">Aún no hay banners.</p>}
      </div>
      <button className="btn btn-primary full big" onClick={() => setEditing({})}><Plus size={22} /> Agregar banner</button>
      <BannerForm banner={editing} sections={catalog.sections || []} count={banners.length} onClose={() => setEditing(null)} />
    </>
  );
}

const EMPTY_BANNER = { title: '', subtitle: '', ctaLabel: 'Ver más', link: '', image: '', style: 'blue', sortOrder: 0, active: true, i18n: {} };

function BannerForm({ banner, sections, count, onClose }) {
  const [form, setForm] = useState(EMPTY_BANNER);
  const [busy, run] = useSaver();
  useEffect(() => { if (banner) setForm(banner.id ? { ...EMPTY_BANNER, ...banner, i18n: banner.i18n || {} } : { ...EMPTY_BANNER, sortOrder: count + 1 }); }, [banner]);
  const submit = (event) => { event.preventDefault(); run(() => saveBanner(form), banner?.id ? 'Banner actualizado' : 'Banner agregado', onClose); };
  const remove = () => {
    if (!window.confirm(`¿Eliminar el banner "${form.title}"? Esta acción no se puede deshacer.`)) return;
    run(() => deleteRow('banners', form.id), 'Banner eliminado', onClose);
  };
  return (
    <Sheet open={!!banner} onClose={onClose} title={banner?.id ? 'Editar banner' : 'Agregar banner'} className="tall">
      <form className="form" onSubmit={submit}>
        <I18nFields form={form} setForm={setForm} fields={[['title', 'Título *'], ['subtitle', 'Texto'], ['ctaLabel', 'Texto del botón']]} />
        <div className="field"><span>Imagen</span><ImageInput value={form.image} onChange={(image) => setForm({ ...form, image })} folder="banners" /></div>
        <div className="field"><span>Estilo</span>
          <div className="tone-options">{TONES.map(([id, label]) => <button type="button" key={id} className={`tone-${id} ${form.style === id ? 'selected' : ''}`} onClick={() => setForm({ ...form, style: id })}>{label}</button>)}</div>
        </div>
        <LinkField value={form.link} onChange={(link) => setForm({ ...form, link })} sections={sections} />
        <label className="check"><input type="checkbox" checked={!!form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Publicado</label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : 'Guardar banner'}</button>
        {banner?.id && <button type="button" className="btn btn-ghost full danger" onClick={remove} disabled={busy}><Trash2 size={17} /> Eliminar banner</button>}
      </form>
    </Sheet>
  );
}

// Fotos de las tarjetas de la portada (las del cartel "Living San Andrés").
export function CardsAdmin() {
  const { catalog } = useApp();
  const cards = childrenOf(catalog.sections || [], null);
  return (
    <>
      <p className="hint">Cambia la foto de cada tarjeta del inicio. Funciona mejor una foto casi cuadrada: se ve la parte de arriba y la de abajo queda tapada por el título. El título y la frase se editan en la pestaña Menú.</p>
      {cards.map((s) => <CardImageEditor key={s.id} section={s} />)}
    </>
  );
}

function CardImageEditor({ section }) {
  const { catalog } = useApp();
  const key = cardImageKey(section.id);
  const saved = typeof catalog.settings[key] === 'string' ? catalog.settings[key] : '';
  const [image, setImage] = useState(saved);
  const [busy, run] = useSaver();
  useEffect(() => { setImage(saved); }, [saved]);
  const current = image || cardImage(section, {});
  const original = cartelImage(section.id) ? 'la foto del cartel' : 'la imagen de la sección';
  return (
    <div className="adm-card form card-img-editor">
      <div className="card-img-head">
        <b>{section.title}</b>
        <small>{image ? (image === saved ? 'Foto personalizada' : 'Foto nueva sin guardar') : `Usando ${original}`}</small>
      </div>
      <ImageInput value={image} onChange={setImage} folder="tarjetas" preview={current} />
      <button className="btn btn-primary full" disabled={busy || image === saved} onClick={() => run(() => setSetting(key, image || ''), 'Foto de la tarjeta actualizada')}>Guardar foto</button>
      {saved && <button className="btn btn-ghost full" disabled={busy} onClick={() => { setImage(''); run(() => setSetting(key, ''), `Se usará ${original}`); }}>Volver a {original}</button>}
    </div>
  );
}

function CoverAdmin() {
  const { catalog } = useApp();
  const [image, setImage] = useState(catalog.settings.hero_image || '');
  const [busy, run] = useSaver();
  return (
    <div className="adm-card form">
      <b>Foto de portada de Inicio</b>
      <ImageInput value={image} onChange={setImage} folder="portada" />
      <button className="btn btn-primary full" disabled={busy} onClick={() => run(() => setSetting('hero_image', image || ''), 'Portada actualizada')}>Guardar portada</button>
      {image && <button className="btn btn-ghost full" disabled={busy} onClick={() => { setImage(''); run(() => setSetting('hero_image', ''), 'Se usará la foto original'); }}>Usar la foto original</button>}
    </div>
  );
}

// ---------- Mapa de descanso: puntos y categorías ----------
export function RestAdmin() {
  const [tab, setTab] = useState('puntos');
  return (
    <>
      <div className="seg two">
        {[['puntos', 'Puntos del mapa'], ['categorias', 'Categorías']].map(([id, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <div className="adm-body">
        <NeedsSql />
        {tab === 'puntos' ? <PointsAdmin /> : <CategoriesAdmin />}
      </div>
    </>
  );
}

function PointsAdmin() {
  const { catalog } = useApp();
  const cats = [...(catalog.restCategories || [])].sort(byOrder);
  const catById = Object.fromEntries(cats.map((c) => [c.id, c]));
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [editing, setEditing] = useState(null);
  const list = (catalog.restPoints || [])
    .filter((p) => (!cat || p.categoryId === cat) && p.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (catById[a.categoryId]?.sortOrder ?? 99) - (catById[b.categoryId]?.sortOrder ?? 99) || a.sortOrder - b.sortOrder);
  return (
    <>
      <label className="search-pill on-light"><Search size={20} /><input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Buscar punto" /></label>
      <label className="field"><span>Categoría</span>
        <select value={cat} onChange={(event) => setCat(event.target.value)}>
          <option value="">Todas ({(catalog.restPoints || []).length})</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
        </select>
      </label>
      <button className="btn btn-primary full big" onClick={() => setEditing({ categoryId: cat || cats[0]?.id })}><Plus size={22} /> Agregar punto</button>
      <div className="adm-card list-card">
        {list.map((p) => (
          <button key={p.id} className={`adm-row adm-row-main ${p.active ? '' : 'is-off'}`} onClick={() => setEditing(p)}>
            <span className="adm-emoji">{catById[p.categoryId]?.emoji || '📍'}</span>
            <div><b>{p.name}</b><small className="muted">{catById[p.categoryId]?.name || 'Sin categoría'} · {Number(p.lat).toFixed(4)}, {Number(p.lng).toFixed(4)}</small>{!p.active && <em className="off-tag"><EyeOff size={12} /> Oculto</em>}</div>
            <Pencil size={18} className="muted-icon" />
          </button>
        ))}
        {!list.length && <p className="muted center">Sin resultados</p>}
      </div>
      <PointForm point={editing} categories={cats} onClose={() => setEditing(null)} />
    </>
  );
}

// Acepta "12.58, -81.69" o un enlace de Google Maps con @lat,lng o !3dlat!4dlng.
export function parseCoords(text) {
  const raw = decodeURIComponent(String(text || ''));
  const m = raw.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/) || raw.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/)
    || raw.match(/[?&](?:q|query|destination)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/) || raw.match(/^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

const EMPTY_POINT = { name: '', categoryId: '', note: '', phone: '', lat: '', lng: '', sortOrder: 0, active: true, i18n: {} };

function PointForm({ point, categories, onClose }) {
  const { notify } = useApp();
  const [form, setForm] = useState(EMPTY_POINT);
  const [paste, setPaste] = useState('');
  const [busy, run] = useSaver();
  useEffect(() => { if (point) { setForm(point.id ? { ...EMPTY_POINT, ...point, i18n: point.i18n || {} } : { ...EMPTY_POINT, categoryId: point.categoryId || '' }); setPaste(''); } }, [point]);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });
  const useGps = () => {
    if (!navigator.geolocation) { notify('Este dispositivo no permite la ubicación'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => setForm((f) => ({ ...f, lat: Number(pos.coords.latitude.toFixed(6)), lng: Number(pos.coords.longitude.toFixed(6)) })),
      () => notify('No se pudo obtener tu ubicación. Revisa los permisos.'),
      { enableHighAccuracy: true, timeout: 20000 },
    );
  };
  const applyPaste = (text) => {
    setPaste(text);
    const c = parseCoords(text);
    if (c) setForm((f) => ({ ...f, ...c }));
  };
  const submit = (event) => { event.preventDefault(); run(() => saveRestPoint(form), point?.id ? 'Punto actualizado' : 'Punto agregado', onClose); };
  const remove = () => {
    if (!window.confirm(`¿Eliminar "${form.name}" del mapa? Esta acción no se puede deshacer.`)) return;
    run(() => deleteRow('rest_points', form.id), 'Punto eliminado', onClose);
  };
  return (
    <Sheet open={!!point} onClose={onClose} title={point?.id ? 'Editar punto' : 'Agregar punto'} className="tall">
      <form className="form" onSubmit={submit}>
        <label className="field"><span>Nombre *</span><input required value={form.name} onChange={set('name')} maxLength={100} /></label>
        <label className="field"><span>Categoría</span>
          <select value={form.categoryId || ''} onChange={set('categoryId')}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
          </select>
        </label>
        <I18nFields form={form} setForm={setForm} fields={[['note', 'Nota (ej. ★ 4,5 · Comida de mar)']]} />
        <label className="field"><span>Teléfono (opcional)</span><input type="tel" value={form.phone || ''} onChange={set('phone')} placeholder="+57 300 000 0000" /></label>

        <div className="field"><span>Ubicación: arrastra el puntero o toca el mapa</span>
          {point && <LocationPicker key={point.id || 'nuevo'} lat={form.lat} lng={form.lng} onChange={(c) => setForm((f) => ({ ...f, ...c }))} />}
        </div>
        <div className="coords-row">
          <label className="field"><span>Latitud</span><input inputMode="decimal" required value={form.lat ?? ''} onChange={set('lat')} placeholder="12.5847" /></label>
          <label className="field"><span>Longitud</span><input inputMode="decimal" required value={form.lng ?? ''} onChange={set('lng')} placeholder="-81.6990" /></label>
          <button type="button" className="btn btn-light btn-sm" onClick={useGps} title="Usar mi ubicación GPS"><Crosshair size={16} /> GPS</button>
        </div>
        <label className="field"><span>O pega un enlace de Google Maps o “lat, lng”</span><input value={paste} onChange={(event) => applyPaste(event.target.value)} placeholder="https://www.google.com/maps/place/…@12.58,-81.69…" /></label>
        {paste && !parseCoords(paste) && <p className="hint">No encontré coordenadas en ese texto. Los enlaces cortos (maps.app.goo.gl) hay que abrirlos primero y copiar el enlace largo.</p>}
        <label className="check"><input type="checkbox" checked={!!form.active} onChange={set('active')} /> Visible en el mapa</label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : 'Guardar punto'}</button>
        {point?.id && <button type="button" className="btn btn-ghost full danger" onClick={remove} disabled={busy}><Trash2 size={17} /> Eliminar punto</button>}
      </form>
    </Sheet>
  );
}

function CategoriesAdmin() {
  const { catalog } = useApp();
  const cats = [...(catalog.restCategories || [])].sort(byOrder);
  const [editing, setEditing] = useState(null);
  const counts = (catalog.restPoints || []).reduce((acc, p) => ({ ...acc, [p.categoryId]: (acc[p.categoryId] || 0) + 1 }), {});
  return (
    <>
      <div className="adm-card list-card">
        {cats.map((c, i) => (
          <div key={c.id} className={`adm-row ${c.active ? '' : 'is-off'}`}>
            <span className="adm-emoji" style={{ boxShadow: `inset 0 0 0 2px ${c.color}` }}>{c.emoji}</span>
            <div><b>{c.name}</b><small className="muted">{counts[c.id] || 0} punto(s){!c.active ? ' · Oculta' : ''}</small></div>
            <div className="adm-actions">
              <MoveButtons list={cats} index={i} table="rest_categories" />
              <button type="button" className="icon-btn soft" onClick={() => setEditing(c)} aria-label="Editar"><Pencil size={16} /></button>
            </div>
          </div>
        ))}
      </div>
      <button className="btn btn-primary full big" onClick={() => setEditing({})}><Plus size={22} /> Agregar categoría</button>
      <CategoryForm category={editing} categories={cats} count={counts[editing?.id] || 0} onClose={() => setEditing(null)} />
    </>
  );
}

const EMPTY_CATEGORY = { id: '', name: '', emoji: '📍', color: '#0b5bd3', sortOrder: 0, active: true, i18n: {} };

function CategoryForm({ category, categories, count, onClose }) {
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [busy, run] = useSaver();
  const isNew = !category?.id;
  useEffect(() => { if (category) setForm(category.id ? { ...EMPTY_CATEGORY, ...category, i18n: category.i18n || {} } : { ...EMPTY_CATEGORY, sortOrder: categories.length + 1 }); }, [category]);
  const submit = (event) => {
    event.preventDefault();
    const id = isNew ? slugify(form.name) || `cat-${Date.now()}` : form.id;
    if (isNew && categories.some((c) => c.id === id)) { alert(`Ya existe la categoría "${id}".`); return; }
    run(() => saveRestCategory({ ...form, id }, isNew), isNew ? 'Categoría agregada' : 'Categoría actualizada', onClose);
  };
  const remove = () => {
    if (!window.confirm(`¿Eliminar la categoría "${form.name}"?${count ? ` Sus ${count} punto(s) quedarán sin categoría.` : ''}`)) return;
    run(() => deleteRow('rest_categories', form.id), 'Categoría eliminada', onClose);
  };
  return (
    <Sheet open={!!category} onClose={onClose} title={isNew ? 'Agregar categoría' : 'Editar categoría'}>
      <form className="form" onSubmit={submit}>
        <I18nFields form={form} setForm={setForm} fields={[['name', 'Nombre *']]} />
        <div className="field-row">
          <label className="field"><span>Emoji</span><input value={form.emoji} onChange={(event) => setForm({ ...form, emoji: event.target.value })} maxLength={8} /></label>
          <label className="field"><span>Color del pin</span><input type="color" value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value })} /></label>
        </div>
        <label className="check"><input type="checkbox" checked={!!form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Visible</label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : 'Guardar categoría'}</button>
        {!isNew && <button type="button" className="btn btn-ghost full danger" onClick={remove} disabled={busy}><Trash2 size={17} /> Eliminar categoría</button>}
      </form>
    </Sheet>
  );
}
