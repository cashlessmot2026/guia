import { useEffect, useMemo, useState } from 'react';
import { BellRing, Eye, Megaphone, MousePointerClick, Plus, Radar, Send, Smartphone, Tag, Trash2 } from 'lucide-react';
import { useApp } from '../context.js';
import { sized } from '../lib/geo.js';
import { supabase } from '../lib/supabase.js';
import { deleteRow, isMissingSql } from '../lib/api.js';
import { fetchCampaigns, fetchMarketingStats, pushSupported, saveGeofence, savePromoScreen, savePromotion, sendCampaign, sendTestPush } from '../lib/marketing.js';
import { byOrder } from '../lib/promo.js';
import { LocationPicker } from '../components/PointsMap.jsx';
import PromoScreen from '../components/PromoScreen.jsx';
import { Sheet, Toggle } from '../components/ui.jsx';
import { I18nFields, ImageInput, useSaver } from './AdminContent.jsx';

const TABS = [['resumen', 'Resumen'], ['banners', 'Banners de pantalla completa'], ['push', 'Notificaciones push'], ['ofertas', 'Tours y ofertas'], ['geocercas', 'Geocercas']];
const KINDS = [['tour', 'Tour'], ['itinerario', 'Itinerario'], ['oferta', 'Oferta']];

// ISO → valor de <input type="datetime-local"> en la hora del teléfono.
const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const dateLabel = (iso) => (iso ? new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }) : '');

function MarketingNeedsSql() {
  const { catalog } = useApp();
  if (catalog.marketingSource === 'supabase') return null;
  return (
    <div className="adm-card form-error">
      Las tablas de marketing aún no existen en Supabase. Ejecuta el archivo <code>supabase/marketing.sql</code> en el SQL Editor de Supabase
      y luego toca “Actualizar datos” en Ajustes. Mientras tanto no se podrá guardar.
    </div>
  );
}

export default function MarketingAdmin() {
  const [tab, setTab] = useState('resumen');
  const [draft, setDraft] = useState(null); // mensaje push preparado desde una oferta
  const toPush = (message) => { setDraft(message); setTab('push'); };
  return (
    <div className="adm-body">
      <div className="seg scroll">
        {TABS.map(([id, label]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      <MarketingNeedsSql />
      {tab === 'resumen' && <Summary />}
      {tab === 'banners' && <ScreensAdmin />}
      {tab === 'push' && <PushAdmin draft={draft} />}
      {tab === 'ofertas' && <OffersAdmin onPush={toPush} />}
      {tab === 'geocercas' && <GeofencesAdmin />}
    </div>
  );
}

// ---------- Enlaces: a dónde lleva un banner, una oferta o un mensaje ----------
function LinkSelect({ value, onChange, label = 'Al tocar, abrir…' }) {
  const { catalog } = useApp();
  const options = useMemo(() => [
    ['', 'Solo abrir la app'],
    ['negocios', 'Negocios aliados'], ['itinerarios', 'Itinerarios'], ['plan', 'Crear itinerario por días'], ['descanso', 'Mapa ¿Necesitas un descanso?'],
    ...catalog.businesses.map((b) => [`negocio/${b.id}`, `Negocio: ${b.name}`]),
    ...(catalog.promotions || []).map((p) => [`oferta/${p.id}`, `Oferta: ${p.title}`]),
  ], [catalog.businesses, catalog.promotions]);
  const known = options.some(([v]) => v === (value || ''));
  const [custom, setCustom] = useState(!known);
  return (
    <div className="field"><span>{label}</span>
      {!custom ? (
        <select value={value || ''} onChange={(event) => (event.target.value === '__custom' ? setCustom(true) : onChange(event.target.value))}>
          {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
          <option value="__custom">Otro enlace (escribir)…</option>
        </select>
      ) : <input value={value || ''} onChange={(event) => onChange(event.target.value)} placeholder="https://… o negocio/…" />}
      {custom && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCustom(false)}>Elegir de la lista</button>}
    </div>
  );
}

function BusinessSelect({ value, onChange, allowNone = true }) {
  const { catalog } = useApp();
  return (
    <label className="field"><span>Negocio aliado</span>
      <select value={value || ''} onChange={(event) => onChange(event.target.value)}>
        {allowNone && <option value="">— Ninguno —</option>}
        {catalog.businesses.map((b) => <option key={b.id} value={b.id}>{b.name}{b.active ? '' : ' (oculto)'}</option>)}
      </select>
    </label>
  );
}

function DateFields({ form, setForm }) {
  return (
    <div className="field-row">
      <label className="field"><span>Desde (opcional)</span><input type="datetime-local" value={toLocalInput(form.startsAt)} onChange={(event) => setForm((f) => ({ ...f, startsAt: event.target.value }))} /></label>
      <label className="field"><span>Hasta (opcional)</span><input type="datetime-local" value={toLocalInput(form.endsAt)} onChange={(event) => setForm((f) => ({ ...f, endsAt: event.target.value }))} /></label>
    </div>
  );
}

// ---------- Resumen ----------
function Summary() {
  const { catalog } = useApp();
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    setData(null); setError('');
    fetchMarketingStats(days).then(setData).catch((e) => setError(isMissingSql(e) ? 'Falta ejecutar supabase/marketing.sql.' : e.message));
  }, [days]);
  if (error) return <p className="form-error">No se pudo cargar el resumen: {error}</p>;
  if (!data) return <p className="muted center">Cargando…</p>;
  const events = data.events || [];
  const sum = (event, prefix) => events.filter((e) => e.event === event && (!prefix || String(e.path || '').startsWith(prefix))).reduce((n, e) => n + Number(e.total), 0);
  const per = (event, path) => events.find((e) => e.event === event && e.path === path)?.total || 0;
  const screens = (catalog.promoScreens || []).map((s) => ({ s, views: per('promo_view', `banner/${s.id}`), clicks: per('promo_click', `banner/${s.id}`), skips: per('promo_skip', `banner/${s.id}`) }));
  const offers = (catalog.promotions || []).map((o) => ({ o, views: per('offer_view', `oferta/${o.id}`) })).sort((a, z) => z.views - a.views);
  const names = Object.fromEntries(catalog.businesses.map((b) => [b.id, b.name]));
  const fences = (catalog.geofences || []).map((f) => ({ f, hits: per('geo_alert', `geo/${f.id}`) }));
  return (
    <>
      <div className="seg">
        {[7, 30, 90].map((d) => <button key={d} className={days === d ? 'active' : ''} onClick={() => setDays(d)}>{d} días</button>)}
      </div>
      <div className="kpis">
        <div className="kpi"><BellRing size={20} /><b>{data.subscribers}</b><small>Suscritos push</small></div>
        <div className="kpi"><Eye size={20} /><b>{sum('promo_view')}</b><small>Banners vistos</small></div>
        <div className="kpi"><MousePointerClick size={20} /><b>{sum('promo_click')}</b><small>Toques banner</small></div>
        <div className="kpi"><Send size={20} /><b>{sum('push_open')}</b><small>Push abiertos</small></div>
        <div className="kpi"><Radar size={20} /><b>{sum('geo_alert')}</b><small>Avisos cercanía</small></div>
        <div className="kpi"><Tag size={20} /><b>{sum('offer_view')}</b><small>Ofertas vistas</small></div>
      </div>
      <p className="hint">Solo cuenta a los turistas (no al admin). Los toques divididos por las vistas dan la efectividad de cada banner.</p>
      {screens.length > 0 && <div className="adm-card list-card">
        <h3 className="block-title">Banners de pantalla completa</h3>
        {screens.map(({ s, views, clicks, skips }) => (
          <div key={s.id} className="stat-row"><div className="stat-name"><b>{s.title}</b><small>{views} vistas · {clicks} toques · {skips} saltados{views ? ` · ${Math.round((clicks / views) * 100)} % efectividad` : ''}</small></div></div>
        ))}
      </div>}
      {offers.length > 0 && <div className="adm-card list-card">
        <h3 className="block-title">Tours y ofertas</h3>
        {offers.map(({ o, views }) => <div key={o.id} className="stat-row"><div className="stat-name"><b>{o.title}</b><small>{names[o.businessId] || 'Sin negocio'} · {views} vistas</small></div></div>)}
      </div>}
      {fences.length > 0 && <div className="adm-card list-card">
        <h3 className="block-title">Geocercas</h3>
        {fences.map(({ f, hits }) => <div key={f.id} className="stat-row"><div className="stat-name"><b>{names[f.businessId] || f.title}</b><small>{hits} avisos enviados · radio {f.radiusM} m</small></div></div>)}
      </div>}
    </>
  );
}

// ---------- Banners de pantalla completa ----------
const EMPTY_SCREEN = { title: '', image: '', imageWide: '', link: '', ctaLabel: '', seconds: 5, maxViews: 2, allowSkip: true, startsAt: '', endsAt: '', active: true, sortOrder: 0 };

function ScreensAdmin() {
  const { catalog } = useApp();
  const [editing, setEditing] = useState(null);
  const [preview, setPreview] = useState(null);
  const [, run] = useSaver();
  const list = [...(catalog.promoScreens || [])].sort(byOrder);
  return (
    <>
      <div className="adm-card">
        <p className="small">Imagen promocional que ocupa toda la pantalla cuando el turista abre la app. Se muestra los segundos que elijas y después aparece la portada.
          Si hay varios activos se muestra el primero de la lista que la persona aún no haya visto el máximo de veces.</p>
        <p className="hint">Tamaño recomendado: 1080 × 1920 px (vertical, celular) y opcional 1920 × 1080 px (horizontal, PC). También acepta un video .mp4 corto.</p>
      </div>
      <div className="adm-card list-card">
        {list.map((s) => (
          <div key={s.id} className={`adm-row ${s.active ? '' : 'is-off'}`}>
            <button className="adm-row-main" onClick={() => setEditing(s)}>
              <img src={sized(s.image, 160)} alt="" className="tall-thumb" />
              <div><b>{s.title}</b><small className="muted">{s.seconds} s · {s.maxViews ? `máx. ${s.maxViews} ${s.maxViews === 1 ? 'vez' : 'veces'} por usuario` : 'siempre'}{s.endsAt ? ` · hasta ${dateLabel(s.endsAt)}` : ''}</small></div>
            </button>
            <button className="icon-btn soft" onClick={() => setPreview(s)} aria-label="Vista previa"><Smartphone size={18} /></button>
            <Toggle on={s.active} onChange={(v) => run(() => savePromoScreen({ ...s, active: v }), v ? 'Banner activado' : 'Banner pausado')} label={`Activar ${s.title}`} />
          </div>
        ))}
        {!list.length && <p className="muted center">Aún no hay banners.</p>}
      </div>
      <button className="btn btn-primary full big" onClick={() => setEditing({ ...EMPTY_SCREEN, sortOrder: list.length + 1 })}><Plus size={22} /> Nuevo banner</button>
      <ScreenForm item={editing} onClose={() => setEditing(null)} onPreview={setPreview} />
      {preview && <PromoScreen promo={preview} preview onDone={() => setPreview(null)} />}
    </>
  );
}

function ScreenForm({ item, onClose, onPreview }) {
  const [form, setForm] = useState(EMPTY_SCREEN);
  const [busy, run] = useSaver();
  useEffect(() => { if (item) setForm({ ...EMPTY_SCREEN, ...item }); }, [item]);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });
  const limited = form.maxViews !== null && form.maxViews !== '';
  const submit = (event) => { event.preventDefault(); run(() => savePromoScreen(form), item?.id ? 'Banner actualizado' : 'Banner creado', onClose); };
  const remove = () => { if (window.confirm(`¿Eliminar el banner "${form.title}"?`)) run(() => deleteRow('promo_screens', form.id), 'Banner eliminado', onClose); };
  return (
    <Sheet open={!!item} onClose={onClose} title={item?.id ? 'Editar banner' : 'Nuevo banner de pantalla completa'} className="tall">
      <form className="form" onSubmit={submit}>
        <label className="field"><span>Nombre (solo lo ves tú) *</span><input required value={form.title} onChange={set('title')} maxLength={120} placeholder="Ej. Promo buceo diciembre" /></label>
        <div className="field"><span>Imagen vertical para celular *</span><ImageInput value={form.image} onChange={(v) => setForm((f) => ({ ...f, image: v }))} folder="marketing" /></div>
        <div className="field"><span>Imagen horizontal para PC (opcional)</span><ImageInput value={form.imageWide} onChange={(v) => setForm((f) => ({ ...f, imageWide: v }))} folder="marketing" /></div>
        <label className="field"><span>Tiempo en pantalla: <b>{form.seconds} segundos</b></span>
          <input type="range" min="2" max="30" value={form.seconds} onChange={set('seconds')} />
        </label>
        <label className="check"><input type="checkbox" checked={limited} onChange={(event) => setForm((f) => ({ ...f, maxViews: event.target.checked ? 2 : null }))} /> Mostrar solo unas veces a cada usuario y luego dejar de mostrarlo</label>
        {limited && <label className="field"><span>Veces por usuario</span><input type="number" min="1" max="50" value={form.maxViews} onChange={set('maxViews')} /></label>}
        <label className="check"><input type="checkbox" checked={!!form.allowSkip} onChange={set('allowSkip')} /> Permitir “Saltar” antes de que termine el tiempo</label>
        <LinkSelect value={form.link} onChange={(v) => setForm((f) => ({ ...f, link: v }))} />
        {form.link && <label className="field"><span>Texto del botón (vacío = toda la imagen es el botón)</span><input value={form.ctaLabel || ''} onChange={set('ctaLabel')} maxLength={40} placeholder="Ej. Reserva con 20 % off" /></label>}
        <DateFields form={form} setForm={setForm} />
        <label className="field"><span>Orden (menor = primero)</span><input type="number" value={form.sortOrder} onChange={set('sortOrder')} /></label>
        <label className="check"><input type="checkbox" checked={!!form.active} onChange={set('active')} /> Activo</label>
        {form.image && <button type="button" className="btn btn-light full" onClick={() => onPreview(form)}><Smartphone size={18} /> Vista previa</button>}
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : 'Guardar banner'}</button>
        {item?.id && <button type="button" className="btn btn-ghost full danger" onClick={remove} disabled={busy}><Trash2 size={17} /> Eliminar banner</button>}
      </form>
    </Sheet>
  );
}

// ---------- Notificaciones push ----------
const EMPTY_PUSH = { title: '', body: '', url: '', image: '' };

function PushAdmin({ draft }) {
  const { catalog, notify, lang } = useApp();
  const [form, setForm] = useState(EMPTY_PUSH);
  const [count, setCount] = useState(null);
  const [history, setHistory] = useState([]);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (draft) setForm({ ...EMPTY_PUSH, ...draft }); }, [draft]);
  const load = () => {
    supabase.from('push_subscriptions').select('id', { count: 'exact', head: true }).then(({ count: c, error }) => setCount(error ? null : c));
    fetchCampaigns().then(setHistory).catch(() => {});
  };
  useEffect(load, []);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });
  const fromOffer = (id) => {
    const o = (catalog.promotions || []).find((p) => p.id === id);
    if (!o) return;
    const biz = catalog.businesses.find((b) => b.id === o.businessId);
    setForm({ title: o.title.slice(0, 80), body: [o.subtitle, o.price].filter(Boolean).join(' · ') || biz?.name || '', url: `oferta/${o.id}`, image: o.image || biz?.image || '' });
  };

  const test = async () => {
    if (!form.title.trim()) { notify('Escribe el título'); return; }
    setBusy(true);
    try { const r = await sendTestPush(form, lang); notify(r.sent ? 'Prueba enviada a este dispositivo' : 'El servicio push rechazó la prueba'); }
    catch (e) { notify(e.message === 'denied' ? 'Debes permitir notificaciones en este navegador' : e.message === 'unsupported' ? 'Este navegador no permite notificaciones push' : `No se pudo enviar: ${e.message}`); }
    setBusy(false);
  };
  const sendAll = async () => {
    if (!form.title.trim()) { notify('Escribe el título'); return; }
    if (!window.confirm(`¿Enviar "${form.title}" a ${count ?? 'todos los'} dispositivos suscritos? No se puede deshacer.`)) return;
    setBusy(true); setProgress({ sent: 0, failed: 0, removed: 0 });
    try { const r = await sendCampaign(form, setProgress); notify(`Enviado a ${r.sent} dispositivo(s)`); load(); }
    catch (e) { notify(`No se pudo enviar: ${e.message}`); }
    setBusy(false);
  };

  return (
    <>
      <div className="adm-card">
        <p className="small">Llega a la barra de notificaciones del celular aunque la app esté cerrada o minimizada, a todos los que tocaron “Activar avisos”.
          En iPhone solo funciona si la app está instalada en la pantalla de inicio (iOS 16.4 o superior).</p>
        <p className="small"><b>{count ?? '—'}</b> dispositivos suscritos.</p>
      </div>
      {(catalog.promotions || []).length > 0 && (
        <label className="field"><span>Rellenar con una oferta (opcional)</span>
          <select value="" onChange={(event) => fromOffer(event.target.value)}>
            <option value="">Elegir tour u oferta…</option>
            {catalog.promotions.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </label>
      )}
      <div className="adm-card form">
        <label className="field"><span>Título * ({form.title.length}/80)</span><input value={form.title} onChange={set('title')} maxLength={80} placeholder="Ej. 2x1 en tour a Johnny Cay" /></label>
        <label className="field"><span>Mensaje ({form.body.length}/300)</span><textarea rows="3" value={form.body} onChange={set('body')} maxLength={300} placeholder="Solo hoy, reserva por WhatsApp desde la app." /></label>
        <LinkSelect value={form.url} onChange={(v) => setForm((f) => ({ ...f, url: v }))} label="Al tocar la notificación, abrir…" />
        <div className="field"><span>Imagen grande (opcional, se ve en Android y PC)</span><ImageInput value={form.image} onChange={(v) => setForm((f) => ({ ...f, image: v }))} folder="marketing" /></div>
        <div className="push-preview">
          <img src="./icon-192.png" alt="" />
          <div><b>{form.title || 'Título de la notificación'}</b><small>{form.body || 'Mensaje'}</small></div>
          {form.image && <img className="push-preview-img" src={sized(form.image, 300)} alt="" />}
        </div>
        {!pushSupported() && <p className="hint">Este navegador no permite notificaciones push; la prueba no funcionará aquí, pero sí puedes enviar a todos.</p>}
        <button type="button" className="btn btn-light full" onClick={test} disabled={busy}><Smartphone size={18} /> Enviarme una prueba</button>
        <button type="button" className="btn btn-primary full" onClick={sendAll} disabled={busy || count === 0}><Send size={18} /> {busy && progress ? `Enviando… ${progress.sent}` : `Enviar a todos (${count ?? '…'})`}</button>
        {progress && !busy && <p className="hint">Último envío: {progress.sent} entregados · {progress.failed} fallidos · {progress.removed} suscripciones vencidas borradas.</p>}
      </div>
      {history.length > 0 && <div className="adm-card list-card">
        <h3 className="block-title">Historial</h3>
        {history.map((h) => <div key={h.id} className="stat-row"><div className="stat-name"><b>{h.title}</b><small>{dateLabel(h.created_at)} · {h.sent} entregados{h.failed ? ` · ${h.failed} fallidos` : ''}</small></div></div>)}
      </div>}
    </>
  );
}

// ---------- Tours, itinerarios y ofertas de aliados ----------
const EMPTY_OFFER = { businessId: '', kind: 'tour', title: '', subtitle: '', description: '', image: '', price: '', link: '', startsAt: '', endsAt: '', active: true, sortOrder: 0, i18n: {} };

function OffersAdmin({ onPush }) {
  const { catalog } = useApp();
  const [editing, setEditing] = useState(null);
  const [, run] = useSaver();
  const list = [...(catalog.promotions || [])].sort(byOrder);
  const names = Object.fromEntries(catalog.businesses.map((b) => [b.id, b]));
  return (
    <>
      <p className="hint">Promociona tours, itinerarios u ofertas de tus negocios aliados. Aparecen en Inicio, en Negocios y en la ficha del negocio, con botón de WhatsApp.</p>
      <div className="adm-card list-card">
        {list.map((o) => (
          <div key={o.id} className={`adm-row ${o.active ? '' : 'is-off'}`}>
            <button className="adm-row-main" onClick={() => setEditing(o)}>
              <img src={sized(o.image || names[o.businessId]?.image, 160)} alt="" />
              <div><b>{o.title}</b><small className="muted">{KINDS.find(([k]) => k === o.kind)?.[1]} · {names[o.businessId]?.name || 'Sin negocio'}{o.price ? ` · ${o.price}` : ''}</small></div>
            </button>
            <button className="icon-btn soft" onClick={() => onPush({ title: o.title.slice(0, 80), body: [o.subtitle, o.price].filter(Boolean).join(' · '), url: `oferta/${o.id}`, image: o.image || names[o.businessId]?.image || '' })} aria-label="Enviar como notificación"><Megaphone size={18} /></button>
            <Toggle on={o.active} onChange={(v) => run(() => savePromotion({ ...o, active: v }), v ? 'Oferta publicada' : 'Oferta pausada')} label={`Publicar ${o.title}`} />
          </div>
        ))}
        {!list.length && <p className="muted center">Aún no hay tours ni ofertas.</p>}
      </div>
      <button className="btn btn-primary full big" onClick={() => setEditing({ ...EMPTY_OFFER, sortOrder: list.length + 1 })}><Plus size={22} /> Nuevo tour u oferta</button>
      <OfferForm item={editing} onClose={() => setEditing(null)} />
    </>
  );
}

function OfferForm({ item, onClose }) {
  const [form, setForm] = useState(EMPTY_OFFER);
  const [busy, run] = useSaver();
  useEffect(() => { if (item) setForm({ ...EMPTY_OFFER, ...item, i18n: item.i18n || {} }); }, [item]);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });
  const submit = (event) => { event.preventDefault(); run(() => savePromotion(form), item?.id ? 'Oferta actualizada' : 'Oferta creada', onClose); };
  const remove = () => { if (window.confirm(`¿Eliminar "${form.title}"?`)) run(() => deleteRow('promotions', form.id), 'Oferta eliminada', onClose); };
  return (
    <Sheet open={!!item} onClose={onClose} title={item?.id ? 'Editar tour u oferta' : 'Nuevo tour u oferta'} className="tall">
      <form className="form" onSubmit={submit}>
        <BusinessSelect value={form.businessId} onChange={(v) => setForm((f) => ({ ...f, businessId: v }))} />
        <label className="field"><span>Tipo</span>
          <select value={form.kind} onChange={set('kind')}>{KINDS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>
        </label>
        <I18nFields form={form} setForm={setForm} fields={[['title', 'Título *'], ['subtitle', 'Subtítulo (ej. Salida 9 a. m. · 4 horas)'], ['description', 'Descripción (qué incluye, recorrido, horarios)', 'textarea']]} />
        <div className="field"><span>Imagen (vacía = la del negocio)</span><ImageInput value={form.image} onChange={(v) => setForm((f) => ({ ...f, image: v }))} folder="marketing" /></div>
        <label className="field"><span>Precio (texto libre)</span><input value={form.price || ''} onChange={set('price')} maxLength={60} placeholder="Desde $120.000 COP por persona" /></label>
        <LinkSelect value={form.link} onChange={(v) => setForm((f) => ({ ...f, link: v }))} label="Botón “Más información” (opcional)" />
        <DateFields form={form} setForm={setForm} />
        <label className="field"><span>Orden</span><input type="number" value={form.sortOrder} onChange={set('sortOrder')} /></label>
        <label className="check"><input type="checkbox" checked={!!form.active} onChange={set('active')} /> Publicada</label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
        {item?.id && <button type="button" className="btn btn-ghost full danger" onClick={remove} disabled={busy}><Trash2 size={17} /> Eliminar</button>}
      </form>
    </Sheet>
  );
}

// ---------- Geocercas ----------
const EMPTY_FENCE = { businessId: '', lat: '', lng: '', radiusM: 150, title: '', body: '', link: '', cooldownHours: 24, active: true };

function GeofencesAdmin() {
  const { catalog } = useApp();
  const [editing, setEditing] = useState(null);
  const [, run] = useSaver();
  const names = Object.fromEntries(catalog.businesses.map((b) => [b.id, b]));
  const list = catalog.geofences || [];
  return (
    <>
      <div className="adm-card">
        <p className="small"><b>¿Cómo funciona?</b> Dibujas un círculo alrededor del negocio. Cuando un turista que activó los avisos entra en ese círculo,
          su celular muestra una notificación: “Estás cerca de…”. Cada persona recibe el aviso de un negocio como máximo una vez en el tiempo de espera que elijas.</p>
        <p className="hint">Límite de la tecnología web: el celular solo comparte la ubicación mientras la app está abierta o recién minimizada.
          Con la app cerrada no hay avisos de cercanía (para eso usa las notificaciones push). Radio recomendado: 100–300 m.</p>
      </div>
      <div className="adm-card list-card">
        {list.map((f) => (
          <div key={f.id} className={`adm-row ${f.active ? '' : 'is-off'}`}>
            <button className="adm-row-main" onClick={() => setEditing(f)}>
              <span className="fence-badge"><Radar size={20} /></span>
              <div><b>{names[f.businessId]?.name || f.title}</b><small className="muted">{f.radiusM} m · {f.title}</small></div>
            </button>
            <Toggle on={f.active} onChange={(v) => run(() => saveGeofence({ ...f, active: v }), v ? 'Geocerca activada' : 'Geocerca pausada')} label="Activar geocerca" />
          </div>
        ))}
        {!list.length && <p className="muted center">Aún no hay geocercas.</p>}
      </div>
      <button className="btn btn-primary full big" onClick={() => setEditing({ ...EMPTY_FENCE })}><Plus size={22} /> Nueva geocerca</button>
      <FenceForm item={editing} onClose={() => setEditing(null)} />
    </>
  );
}

function FenceForm({ item, onClose }) {
  const { catalog, notify } = useApp();
  const [form, setForm] = useState(EMPTY_FENCE);
  const [busy, run] = useSaver();
  useEffect(() => { if (item) setForm({ ...EMPTY_FENCE, ...item }); }, [item]);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });
  const pickBusiness = (id) => {
    const b = catalog.businesses.find((x) => x.id === id);
    setForm((f) => ({
      ...f, businessId: id,
      ...(b?.lat != null && b?.lng != null ? { lat: b.lat, lng: b.lng } : {}),
      title: f.title || (b ? `Estás cerca de ${b.name}`.slice(0, 80) : ''),
      body: f.body || b?.tagline || '',
    }));
    if (b && (b.lat == null || b.lng == null)) notify('Ese negocio no tiene ubicación: márcala en el mapa (o en Negocios → editar).');
  };
  const submit = (event) => { event.preventDefault(); run(() => saveGeofence(form), item?.id ? 'Geocerca actualizada' : 'Geocerca creada', onClose); };
  const remove = () => { if (window.confirm('¿Eliminar esta geocerca?')) run(() => deleteRow('geofences', form.id), 'Geocerca eliminada', onClose); };
  return (
    <Sheet open={!!item} onClose={onClose} title={item?.id ? 'Editar geocerca' : 'Nueva geocerca'} className="tall">
      <form className="form" onSubmit={submit}>
        <BusinessSelect value={form.businessId} onChange={pickBusiness} />
        <div className="field"><span>Centro: arrastra el puntero o toca el mapa</span>
          {item && <LocationPicker key={item.id || 'nueva'} lat={form.lat} lng={form.lng} radius={form.radiusM} onChange={(c) => setForm((f) => ({ ...f, ...c }))} />}
        </div>
        <label className="field"><span>Radio: <b>{form.radiusM} m</b></span><input type="range" min="30" max="2000" step="10" value={form.radiusM} onChange={set('radiusM')} /></label>
        <label className="field"><span>Título del aviso *</span><input required value={form.title} onChange={set('title')} maxLength={80} placeholder="Estás cerca de…" /></label>
        <label className="field"><span>Mensaje</span><textarea rows="2" value={form.body} onChange={set('body')} maxLength={200} placeholder="Muestra esta notificación y recibe 10 % de descuento" /></label>
        <LinkSelect value={form.link} onChange={(v) => setForm((f) => ({ ...f, link: v }))} label="Al tocar el aviso, abrir… (vacío = ficha del negocio)" />
        <label className="field"><span>Volver a avisar a la misma persona después de (horas)</span><input type="number" min="1" max="720" value={form.cooldownHours} onChange={set('cooldownHours')} /></label>
        <label className="check"><input type="checkbox" checked={!!form.active} onChange={set('active')} /> Activa</label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : 'Guardar geocerca'}</button>
        {item?.id && <button type="button" className="btn btn-ghost full danger" onClick={remove} disabled={busy}><Trash2 size={17} /> Eliminar geocerca</button>}
      </form>
    </Sheet>
  );
}
