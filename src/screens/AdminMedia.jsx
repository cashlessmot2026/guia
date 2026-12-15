import { useEffect, useMemo, useState } from 'react';
import { Pencil, RotateCcw, Search } from 'lucide-react';
import { useApp } from '../context.js';
import { sized } from '../lib/geo.js';
import { DICT_KEYS, LANGS, USED_KEYS, defaultText } from '../lib/i18n.js';
import { savePlace, saveItinerary, setSetting } from '../lib/api.js';
import { childrenOf } from '../lib/sections.js';
import { MEDIA_KEYS, SECTION_ART, defaultCardImage, defaultHeroImage, savedImage } from '../lib/siteMedia.js';
import { IMG } from '../data/seed.js';
import { Sheet } from '../components/ui.jsx';
import { ImageInput, useSaver } from './AdminContent.jsx';

const normalize = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const byOrder = (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0);

// ---------- Una imagen reemplazable (guardada en app_settings) ----------
export function ImageSlot({ title, settingKey, fallback = '', fallbackLabel = 'la imagen original', folder = 'contenido', emoji }) {
  const { catalog } = useApp();
  const saved = savedImage(catalog.settings, settingKey);
  const [image, setImage] = useState(saved);
  const [busy, run] = useSaver();
  useEffect(() => { setImage(saved); }, [saved]);
  const status = image ? (image === saved ? 'Imagen personalizada' : 'Imagen nueva sin guardar') : (fallback ? `Usando ${fallbackLabel}` : emoji ? `Usando el emoji ${emoji}` : 'Sin imagen');
  return (
    <div className="adm-card form card-img-editor">
      <div className="card-img-head"><b>{title}</b><small>{status}</small></div>
      <ImageInput value={image} onChange={setImage} folder={folder} preview={fallback} placeholder={emoji} />
      <button type="button" className="btn btn-primary full" disabled={busy || image === saved} onClick={() => run(() => setSetting(settingKey, image || ''), 'Imagen guardada')}>Guardar imagen</button>
      {saved && <button type="button" className="btn btn-ghost full" disabled={busy} onClick={() => { setImage(''); run(() => setSetting(settingKey, ''), fallback || !emoji ? `Se usará ${fallbackLabel}` : 'Se usará el emoji'); }}><RotateCcw size={16} /> {fallback || !emoji ? `Volver a ${fallbackLabel}` : 'Volver al emoji'}</button>}
    </div>
  );
}

function Group({ title, note, children, open = false }) {
  return (
    <details className="adm-group" open={open}>
      <summary><b>{title}</b>{note && <small>{note}</small>}</summary>
      <div className="adm-group-body">{children}</div>
    </details>
  );
}

// ---------- Todas las imágenes de la página ----------
export function ImagesAdmin() {
  const { catalog } = useApp();
  const sections = (catalog.sections || []).filter((s) => s.active !== false);
  const roots = childrenOf(sections, null);
  const cats = [...(catalog.restCategories || [])].filter((c) => c.active !== false).sort(byOrder);
  const original = (s) => (SECTION_ART[s.id] ? 'la foto del cartel' : 'la imagen de la sección');
  // Una sección y todas sus sub-secciones, en orden.
  const tree = (s, depth = 0) => [{ s, depth }, ...childrenOf(sections, s.id).flatMap((k) => tree(k, depth + 1))];

  return (
    <>
      <p className="hint">Toca un grupo para abrirlo. En cada imagen puedes subir una foto o pegar un enlace, y volver a la original cuando quieras. Las fotos de banners, negocios, lugares e itinerarios se cambian en sus propias pestañas.</p>
      <Group title="Inicio" note="Portada y pantalla de bienvenida" open>
        <ImageSlot title="Foto de portada del inicio" settingKey={MEDIA_KEYS.homeHero} fallback={IMG.palmsBeach} fallbackLabel="la foto original" folder="portada" />
        <ImageSlot title="Fondo de la pantalla de bienvenida" settingKey={MEDIA_KEYS.splash} fallback={IMG.dock} fallbackLabel="la foto original" folder="portada" />
      </Group>
      <Group title="Tarjetas del inicio" note="Bienvenido, Explora la isla, Cultura local…">
        {roots.map((s) => <ImageSlot key={s.id} title={s.title} settingKey={MEDIA_KEYS.card(s.id)} fallback={defaultCardImage(s)} fallbackLabel={original(s)} folder="tarjetas" />)}
      </Group>
      {roots.map((root) => (
        <Group key={root.id} title={`Página: ${root.title}`} note="Encabezado y tarjetas de la página">
          {tree(root).map(({ s, depth }) => (
            <div key={s.id} className="adm-slot-pair" style={{ '--depth': depth }}>
              <ImageSlot title={`${s.title} · encabezado`} settingKey={MEDIA_KEYS.sectionHero(s.id)} fallback={defaultHeroImage(s)} fallbackLabel={original(s)} folder="secciones" />
              {depth > 0 && <ImageSlot title={`${s.title} · tarjeta`} settingKey={MEDIA_KEYS.card(s.id)} fallback={defaultCardImage(s)} fallbackLabel={original(s)} folder="tarjetas" />}
            </div>
          ))}
        </Group>
      ))}
      <Group title="Iconos del mapa de descanso" note="Reemplaza el emoji de cada categoría por una imagen">
        {cats.map((c) => <ImageSlot key={c.id} title={c.name} settingKey={MEDIA_KEYS.restCategory(c.id)} emoji={c.emoji} fallbackLabel="el emoji" folder="iconos" />)}
        <p className="hint">Para que un solo punto tenga su propia imagen, ábrelo en Mapa → Puntos del mapa.</p>
      </Group>
    </>
  );
}

// ---------- Textos de la interfaz, en cada idioma ----------
const PRIORITY_KEYS = [
  '¡Hola, {name}!', '¿Qué te gustaría hacer hoy?', 'Buscar lugares, actividades...', 'Living San Andrés', 'Más que un souvenir, una experiencia',
  'Descubre la magia del Caribe', 'Aventuras bajo el mar', 'Vive nuestras raíces', 'Aprende nuestra lengua', 'Tips para tu viaje',
  'Frases en Kriol Raizal', 'Diccionario en Kriol Raizal',
  '¿Necesitas un descanso?', 'Restaurantes, bares, gasolineras y más en el mapa', 'Ver el mapa',
  'Lleva Livingsai en tu celular', 'Ábrela como app, incluso sin internet.', 'Instalar app',
  'Recomendados para ti', 'Negocios prioritarios', 'Itinerarios para ti', '¿Necesitas ayuda?', 'Pregunta a nuestro Agente Turístico', 'Chatear ahora',
  'Tu guía para vivir San Andrés Islas', 'Comenzar', 'San Andrés Isla, Colombia',
];

const cleanTexts = (texts) => Object.fromEntries(Object.entries(texts || {})
  .map(([lang, rows]) => [lang, Object.fromEntries(Object.entries(rows || {}).filter(([, v]) => typeof v === 'string' && v.trim()))])
  .filter(([, rows]) => Object.keys(rows).length));

export function TextsAdmin() {
  const { catalog } = useApp();
  const raw = catalog.settings.site_texts;
  const saved = useMemo(() => cleanTexts(raw && typeof raw === 'object' ? raw : {}), [raw]);
  const savedJson = JSON.stringify(saved);
  const [draft, setDraft] = useState(saved);
  const [lng, setLng] = useState('es');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(30);
  const [busy, run] = useSaver();
  const draftJson = JSON.stringify(cleanTexts(draft));
  const dirty = draftJson !== savedJson;
  useEffect(() => { if (!dirty) setDraft(saved); }, [savedJson]); // eslint-disable-line react-hooks/exhaustive-deps

  const keys = useMemo(() => [...new Set([...PRIORITY_KEYS, ...USED_KEYS, ...DICT_KEYS])], []);
  const term = normalize(q.trim());
  const list = keys.filter((k) => !term || normalize(`${k} ${defaultText(lng, k)} ${draft[lng]?.[k] || ''}`).includes(term));
  const changed = Object.values(cleanTexts(draft)).reduce((n, rows) => n + Object.keys(rows).length, 0);
  const setText = (key, value) => setDraft((d) => ({ ...d, [lng]: { ...(d[lng] || {}), [key]: value } }));

  return (
    <>
      <p className="hint">Cambia cualquier texto de la página (botones, títulos, frases). Deja el cuadro vacío para usar el texto original. No borres lo que está entre llaves, como <code>{'{name}'}</code>: ahí la app pone un dato. Los títulos y párrafos de cada sección se editan en Menú; los de lugares e itinerarios, en sus pestañas.</p>
      <div className="lang-tabs">
        {LANGS.map((l) => <button key={l.code} type="button" className={lng === l.code ? 'active' : ''} onClick={() => setLng(l.code)}>{l.flag} {l.label}</button>)}
      </div>
      <label className="search-pill on-light"><Search size={18} /><input value={q} onChange={(event) => { setQ(event.target.value); setLimit(30); }} placeholder="Buscar un texto…" /></label>
      <div className="adm-card text-list">
        {list.slice(0, limit).map((k) => {
          const value = draft[lng]?.[k] ?? '';
          const original = defaultText(lng, k);
          return (
            <div key={k} className={`text-row ${value.trim() ? 'is-changed' : ''}`}>
              <small>{lng === 'es' ? 'Texto original' : `Original (${k})`}: {original}</small>
              <textarea rows={original.length > 70 ? 3 : 1} value={value} placeholder={original} onChange={(event) => setText(k, event.target.value)} />
              {value && <button type="button" className="link-btn" onClick={() => setText(k, '')}>Usar el original</button>}
            </div>
          );
        })}
        {!list.length && <p className="muted center">Sin resultados</p>}
        {list.length > limit && <button type="button" className="btn btn-light full" onClick={() => setLimit((n) => n + 40)}>Ver más ({list.length - limit})</button>}
      </div>
      <div className="adm-save-bar">
        <span>{dirty ? 'Tienes cambios sin guardar' : `${changed} texto(s) cambiados`}</span>
        <button type="button" className="btn btn-primary" disabled={!dirty || busy} onClick={() => run(() => setSetting('site_texts', cleanTexts(draft)), 'Textos guardados')}>{busy ? 'Guardando…' : 'Guardar textos'}</button>
      </div>
    </>
  );
}

// ---------- Lugares ----------
export function PlacesAdmin() {
  const { catalog } = useApp();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const term = normalize(q.trim());
  const list = (catalog.places || []).filter((p) => !term || normalize(`${p.name} ${p.area} ${p.tagline}`).includes(term));
  return (
    <>
      <p className="hint">Edita el nombre, las descripciones y la foto de cada lugar (Explorar, Recomendados e itinerarios).</p>
      <label className="search-pill on-light"><Search size={18} /><input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Buscar lugar…" /></label>
      <div className="adm-card list-card">
        {list.map((p) => (
          <button key={p.id} className="adm-row adm-row-main" onClick={() => setEditing(p)}>
            {p.image ? <img src={sized(p.image, 160)} alt="" /> : <span className="adm-emoji">{p.emoji || '📍'}</span>}
            <div><b>{p.name}</b><small className="muted">{p.area || p.tagline || ''}{p.featured ? ' · ★ Recomendado' : ''}</small></div>
            <Pencil size={18} className="muted-icon" />
          </button>
        ))}
        {!list.length && <p className="muted center">Sin resultados</p>}
      </div>
      <PlaceForm place={editing} onClose={() => setEditing(null)} />
    </>
  );
}

function PlaceForm({ place, onClose }) {
  const [form, setForm] = useState({});
  const [busy, run] = useSaver();
  useEffect(() => { if (place) setForm({ ...place }); }, [place]);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });
  const submit = (event) => { event.preventDefault(); run(() => savePlace(form), 'Lugar actualizado', onClose); };
  return (
    <Sheet open={!!place} onClose={onClose} title="Editar lugar" className="tall">
      <form className="form" onSubmit={submit}>
        <label className="field"><span>Nombre *</span><input required value={form.name || ''} onChange={set('name')} maxLength={100} /></label>
        <label className="field"><span>Frase corta</span><input value={form.tagline || ''} onChange={set('tagline')} maxLength={120} /></label>
        <div className="field-row">
          <label className="field"><span>Zona</span><input value={form.area || ''} onChange={set('area')} /></label>
          <label className="field"><span>Duración</span><input value={form.duration || ''} onChange={set('duration')} /></label>
        </div>
        <label className="field"><span>Descripción</span><textarea rows={5} value={form.description || ''} onChange={set('description')} /></label>
        <label className="field"><span>Consejo de tu guía</span><textarea rows={3} value={form.tip || ''} onChange={set('tip')} /></label>
        <div className="field"><span>Foto</span><ImageInput value={form.image || ''} onChange={(image) => setForm({ ...form, image })} folder="lugares" /></div>
        <label className="check"><input type="checkbox" checked={!!form.featured} onChange={set('featured')} /> Mostrar en "Recomendados para ti"</label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : 'Guardar lugar'}</button>
      </form>
    </Sheet>
  );
}

// ---------- Itinerarios ----------
export function ItinerariesAdmin() {
  const { catalog } = useApp();
  const [editing, setEditing] = useState(null);
  return (
    <>
      <p className="hint">Edita el título, la descripción y la foto de cada itinerario.</p>
      <div className="adm-card list-card">
        {(catalog.itineraries || []).map((it) => (
          <button key={it.id} className="adm-row adm-row-main" onClick={() => setEditing(it)}>
            {it.image ? <img src={sized(it.image, 160)} alt="" /> : <span className="adm-emoji">🧭</span>}
            <div><b>{it.title}</b><small className="muted">{it.badge} · {it.duration} · {it.stops.length} paradas</small></div>
            <Pencil size={18} className="muted-icon" />
          </button>
        ))}
      </div>
      <ItineraryForm itinerary={editing} onClose={() => setEditing(null)} />
    </>
  );
}

function ItineraryForm({ itinerary, onClose }) {
  const [form, setForm] = useState({});
  const [busy, run] = useSaver();
  useEffect(() => { if (itinerary) setForm({ ...itinerary }); }, [itinerary]);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });
  const submit = (event) => { event.preventDefault(); run(() => saveItinerary(form), 'Itinerario actualizado', onClose); };
  return (
    <Sheet open={!!itinerary} onClose={onClose} title="Editar itinerario" className="tall">
      <form className="form" onSubmit={submit}>
        <label className="field"><span>Título *</span><input required value={form.title || ''} onChange={set('title')} maxLength={100} /></label>
        <label className="field"><span>Subtítulo</span><input value={form.subtitle || ''} onChange={set('subtitle')} /></label>
        <div className="field-row">
          <label className="field"><span>Etiqueta</span><input value={form.badge || ''} onChange={set('badge')} /></label>
          <label className="field"><span>Duración</span><input value={form.duration || ''} onChange={set('duration')} /></label>
        </div>
        <label className="field"><span>Descripción</span><textarea rows={5} value={form.description || ''} onChange={set('description')} /></label>
        <div className="field"><span>Foto</span><ImageInput value={form.image || ''} onChange={(image) => setForm({ ...form, image })} folder="itinerarios" /></div>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : 'Guardar itinerario'}</button>
      </form>
    </Sheet>
  );
}
