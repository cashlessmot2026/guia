import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Globe, Heart, Images, List, Map as MapIcon, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { useApp } from '../context.js';
import { back, go } from '../lib/router.js';
import { directionsUrl, distanceKm, formatKm, sized, telUrl, webUrl, whatsappUrl } from '../lib/geo.js';
import { createReservation, trackEvent } from '../lib/api.js';
import { EmptyState, PageHeader, Rating, Sheet } from '../components/ui.jsx';
import { OfferStrip } from './Offers.jsx';

// El mapa (Leaflet) se carga solo cuando se abre, para que la app inicie rápido.
const PointsMap = lazy(() => import('../components/PointsMap.jsx'));
const located = (list) => list.filter((b) => b.lat != null && b.lng != null && !Number.isNaN(b.lat) && !Number.isNaN(b.lng));
const bizPoint = (b) => ({ id: b.id, name: b.name, lat: b.lat, lng: b.lng, icon: b.image, color: b.level === 'Premium' || b.level === 'Prioritario' ? '#f5b400' : '#0b5bd3' });

const badgeFor = (level, t) => (level === 'Premium' ? '👑 Premium' : level === 'Prioritario' ? '🔥 Top' : `⭐ ${t('Aliado')}`);

export function Businesses() {
  const { publicBusinesses, t } = useApp();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 4500);
    return () => clearInterval(timer);
  }, []);
  const [view, setView] = useState('lista');
  const onMap = located(publicBusinesses);
  return (
    <div className="screen">
      <PageHeader title={t('Negocios Prioritarios')} />
      <p className="screen-lead strong">{t('Disfruta más con nuestros aliados')}</p>
      {publicBusinesses.length === 0 && <EmptyState emoji="🏝️" title={t('Pronto tendremos aliados')} text={t('Aún no hay negocios publicados.')} />}
      {onMap.length > 0 && (
        <div className="view-switch">
          <button className={view === 'lista' ? 'active' : ''} onClick={() => setView('lista')}><List size={17} /> {t('Lista')}</button>
          <button className={view === 'mapa' ? 'active' : ''} onClick={() => setView('mapa')}><MapIcon size={17} /> {t('Mapa')}</button>
        </div>
      )}
      {view === 'mapa' && onMap.length > 0 ? <BusinessesMap businesses={onMap} /> : (
        <div className="biz-list">
          {publicBusinesses.map((b, i) => <BusinessBanner key={b.id} business={b} frame={tick + i} />)}
        </div>
      )}
      <OfferStrip />
    </div>
  );
}

// Mapa con la ubicación de los negocios aliados.
function BusinessesMap({ businesses }) {
  const { userPos, t } = useApp();
  const [active, setActive] = useState(null);
  const selected = businesses.find((b) => b.id === active);
  const km = selected && formatKm(distanceKm(userPos, selected));
  return (
    <div className="biz-map">
      <div className="biz-map-box">
        <Suspense fallback={<div className="screen-loading"><span /></div>}>
          <PointsMap points={businesses.map(bizPoint)} activeId={active} userPos={userPos} onSelect={(p) => setActive(p.id)} layerLabel={t('Capa')} />
        </Suspense>
      </div>
      {selected ? (
        <button className="biz-map-card" onClick={() => go(`negocio/${selected.id}`)}>
          <img src={sized(selected.image, 200)} alt="" />
          <div><b>{selected.name}</b><small>{selected.tagline || selected.category}</small>{km && <small><MapPin size={12} /> {km}</small>}</div>
          <ArrowRight size={20} />
        </button>
      ) : <p className="muted small center">{t('Toca un punto para ver el negocio.')}</p>}
    </div>
  );
}

function BusinessBanner({ business, frame }) {
  const { t } = useApp();
  const images = business.gallery?.length ? business.gallery : [business.image];
  const [manual, setManual] = useState(null);
  const current = manual ?? frame % images.length;
  const cover = current === 0 && business.image ? business.image : images[current];
  return (
    <article className="biz-banner-wrap">
      <button className="biz-banner" onClick={() => go(`negocio/${business.id}`)} style={{ backgroundImage: `linear-gradient(90deg, rgba(0,22,66,.85) 0%, rgba(0,22,66,.35) 62%, rgba(0,0,0,0)), url(${sized(cover, 900)})` }}>
        <span className="badge badge-yellow">{badgeFor(business.level, t)}</span>
        <b>{business.name}</b>
        <small>{business.tagline}</small>
        <span className="btn btn-yellow btn-sm">{business.ctaLabel || t('Reservar Ahora')} <ArrowRight size={16} strokeWidth={2.6} /></span>
      </button>
      {images.length > 1 && <div className="dots">{images.map((_, i) => <button key={i} className={i === current ? 'active' : ''} onClick={() => setManual(i)} aria-label={`Imagen ${i + 1}`} />)}</div>}
    </article>
  );
}

export function BusinessDetail({ id }) {
  const { catalog, isFavorite, toggleFavorite, userPos, addReservation, notify, dbStatus, t, locale } = useApp();
  const business = catalog.businesses.find((b) => b.id === id);
  const [slide, setSlide] = useState(0);
  const [reserveOpen, setReserveOpen] = useState(false);
  const galleryRef = useRef(null);
  useEffect(() => { if (business) trackEvent(business.id, 'view'); }, [business?.id]);

  if (!business) return <div className="screen"><PageHeader title={t('Negocio')} /><EmptyState emoji="🏝️" title={t('Negocio no encontrado')} text={t('Puede que ya no esté disponible.')} action={t('Ver aliados')} onAction={() => go('negocios')} /></div>;

  const images = [business.image, ...(business.gallery || []).filter((g) => g !== business.image)].filter(Boolean);
  const km = formatKm(distanceKm(userPos, business));
  const fav = isFavorite(`b:${business.id}`);
  const actions = [
    { key: 'call', label: t('Llamar'), Icon: Phone, href: telUrl(business.phone), cls: 'blue' },
    { key: 'whatsapp', label: 'WhatsApp', Icon: MessageCircle, href: whatsappUrl(business.whatsapp, `Hola, vi ${business.name} en Livingsai y quiero más información.`), cls: 'green' },
    { key: 'directions', label: t('Cómo llegar'), Icon: Navigation, href: directionsUrl(business), cls: 'blue' },
    { key: 'web', label: t('Web'), Icon: Globe, href: webUrl(business.website), cls: 'blue' },
  ];
  const onScroll = () => {
    const el = galleryRef.current;
    if (el) setSlide(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div className="screen detail with-cta">
      <div className="detail-gallery">
        <div className="gallery-track" ref={galleryRef} onScroll={onScroll}>
          {images.map((src, i) => <img key={i} src={sized(src, 1000)} alt={i === 0 ? business.name : ''} />)}
        </div>
        <div className="gallery-overlay">
          <button className="icon-btn glass" onClick={() => back('negocios')} aria-label={t('Volver')}><ArrowLeft size={22} /></button>
          <button className={`icon-btn glass ${fav ? 'is-fav' : ''}`} onClick={() => toggleFavorite(`b:${business.id}`)} aria-label={t('Favorito')}><Heart size={22} fill={fav ? '#ff3b5c' : 'none'} /></button>
        </div>
        {business.level !== 'Normal' && business.level !== 'Básico' && <span className="badge badge-yellow hero-badge">⭐ {business.level}</span>}
        {images.length > 1 && <span className="gallery-count"><Images size={14} /> {slide + 1}/{images.length}</span>}
      </div>
      <div className="detail-body">
        <h1 className="detail-title">{business.name}</h1>
        <p className="detail-sub">{business.category}</p>
        <div className="meta-row">
          {business.rating != null && <span className="rating-line"><Rating value={business.rating} />{business.reviewsCount ? <em>({t('{n} reseñas', { n: Number(business.reviewsCount).toLocaleString(locale) })})</em> : null}</span>}
          <span className="push"><MapPin size={16} /> {km || business.address || 'San Andrés'}</span>
        </div>
        <div className="action-row">
          {actions.map(({ key, label, Icon, href, cls }) => (
            <a key={key} className={`action ${href ? '' : 'is-disabled'}`} href={href || undefined} target={key === 'call' ? undefined : '_blank'} rel="noopener noreferrer"
              onClick={(event) => { if (!href) { event.preventDefault(); notify(t('{label}: dato no disponible todavía', { label })); } else trackEvent(business.id, key); }}>
              <span className={`action-icon ${cls}`}><Icon size={24} /></span>{label}
            </a>
          ))}
        </div>
        <h3 className="block-title">{t('Descripción')}</h3>
        <p className="detail-text">{business.description || business.tagline}</p>
        {business.lat != null && business.lng != null && (
          <>
            <h3 className="block-title">{t('Ubicación')}</h3>
            <div className="biz-mini-map">
              <Suspense fallback={<div className="screen-loading"><span /></div>}>
                <PointsMap points={[bizPoint(business)]} activeId={business.id} userPos={userPos} layerLabel={t('Capa')} />
              </Suspense>
            </div>
            {business.address && <p className="muted small"><MapPin size={13} /> {business.address}</p>}
          </>
        )}
        {dbStatus !== 'ok' && <p className="muted small">{t('Modo sin conexión a la base de datos: tu solicitud se guardará en este dispositivo.')}</p>}
      </div>
      <div className="detail-offers"><OfferStrip businessId={business.id} title={t('Tours y ofertas de {name}', { name: business.name })} /></div>
      <div className="cta-bar"><button className="btn btn-primary full big" onClick={() => setReserveOpen(true)}>{business.ctaLabel || t('Reservar')}</button></div>
      <ReserveSheet open={reserveOpen} onClose={() => setReserveOpen(false)} business={business} onDone={addReservation} notify={notify} />
    </div>
  );
}

function ReserveSheet({ open, onClose, business, onDone, notify }) {
  const { t } = useApp();
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({ name: '', phone: '', date: today, people: 2, notes: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    let remote = true;
    let id = null;
    try { id = await createReservation({ ...form, businessId: business.id }); }
    catch { remote = false; }
    const record = { id: id || `local-${Date.now()}`, businessId: business.id, businessName: business.name, ...form, status: remote ? 'Enviada' : 'Guardada en el dispositivo', createdAt: new Date().toISOString() };
    onDone(record);
    setSending(false);
    setSent(record);
    notify(remote ? t('Solicitud de reserva enviada') : t('Reserva guardada en tu dispositivo'));
  };
  const wa = sent && whatsappUrl(business.whatsapp, `Hola ${business.name}, quiero reservar para ${sent.people} persona(s) el ${sent.date}. Mi nombre es ${sent.name}.${sent.notes ? ` ${sent.notes}` : ''}`);
  const close = () => { setSent(null); onClose(); };

  return (
    <Sheet open={open} onClose={close} title={sent ? t('¡Solicitud registrada!') : t('Reservar en {name}', { name: business.name })}>
      {sent ? (
        <div className="reserve-done">
          <p>{sent.status === 'Enviada' ? t('El negocio recibirá tu solicitud y te contactará para confirmar.') : t('No hay conexión con la base de datos. Contacta al negocio para confirmar tu reserva.')}</p>
          {wa && <a className="btn btn-whatsapp full" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} /> {t('Confirmar por WhatsApp')}</a>}
          <button className="btn btn-light full" onClick={() => { close(); go('reservas'); }}>{t('Ver mis reservas')}</button>
        </div>
      ) : (
        <form className="form" onSubmit={submit}>
          <label className="field"><span>{t('Nombre completo')}</span><input required value={form.name} onChange={set('name')} autoComplete="name" maxLength={80} /></label>
          <label className="field"><span>{t('Teléfono / WhatsApp')}</span><input required type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" maxLength={25} /></label>
          <div className="field-row">
            <label className="field"><span>{t('Fecha')}</span><input required type="date" min={today} value={form.date} onChange={set('date')} /></label>
            <label className="field"><span>{t('Personas')}</span><input required type="number" min="1" max="50" value={form.people} onChange={set('people')} /></label>
          </div>
          <label className="field"><span>{t('Comentarios (opcional)')}</span><textarea rows="2" value={form.notes} onChange={set('notes')} maxLength={300} /></label>
          <button className="btn btn-primary full" disabled={sending}>{sending ? t('Enviando…') : t('Enviar solicitud')}</button>
          <p className="muted small center">{t('Tus datos se comparten solo con el negocio para gestionar la reserva.')}</p>
        </form>
      )}
    </Sheet>
  );
}
