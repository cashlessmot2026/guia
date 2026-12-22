import { useEffect, useMemo } from 'react';
import { ArrowLeft, ExternalLink, MapPin, MessageCircle, Navigation, Store, Tag } from 'lucide-react';
import { useApp } from '../context.js';
import { back, go } from '../lib/router.js';
import { directionsUrl, sized, whatsappUrl } from '../lib/geo.js';
import { openLink } from '../lib/sections.js';
import { isExternal, visiblePromotions } from '../lib/promo.js';
import { EmptyState, PageHeader, SectionTitle } from '../components/ui.jsx';

const KIND_LABEL = { tour: 'Tour', itinerario: 'Itinerario', oferta: 'Oferta' };

export function useOffers(businessId) {
  const { catalog } = useApp();
  return useMemo(() => visiblePromotions(catalog.promotions, catalog.businesses)
    .filter((p) => !businessId || p.businessId === businessId), [catalog.promotions, catalog.businesses, businessId]);
}

// Tarjetas horizontales de tours, itinerarios y ofertas de los aliados.
export function OfferStrip({ businessId, title }) {
  const { catalog, t, tr } = useApp();
  const offers = useOffers(businessId);
  if (!offers.length) return null;
  const byId = Object.fromEntries(catalog.businesses.map((b) => [b.id, b]));
  return (
    <>
      <SectionTitle icon="🎟️" title={title || t('Tours y ofertas de aliados')} />
      <div className="h-scroll">
        {offers.map((o) => (
          <button key={o.id} className="mini-itin offer-card" onClick={() => go(`oferta/${o.id}`)}>
            <img src={sized(o.image || byId[o.businessId]?.image, 500)} alt="" loading="lazy" />
            <span className="badge badge-yellow">{t(KIND_LABEL[o.kind] || 'Oferta')}</span>
            {o.price && <span className="offer-price">{o.price}</span>}
            <b>{tr(o, 'title')}</b>
            <small><Store size={13} /> {byId[o.businessId]?.name || tr(o, 'subtitle')}</small>
          </button>
        ))}
      </div>
    </>
  );
}

export function OfferDetail({ id, onSeen }) {
  const { catalog, t, tr } = useApp();
  const offer = (catalog.promotions || []).find((p) => p.id === id);
  const business = offer && catalog.businesses.find((b) => b.id === offer.businessId);
  useEffect(() => { if (offer) onSeen?.(offer.id); }, [offer?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!offer || !offer.active) {
    return <div className="screen"><PageHeader title={t('Oferta')} /><EmptyState emoji="🎟️" title={t('Esta oferta ya no está disponible')} text={t('Mira las demás promociones de nuestros aliados.')} action={t('Ver aliados')} onAction={() => go('negocios')} /></div>;
  }
  const title = tr(offer, 'title');
  const wa = business && whatsappUrl(business.whatsapp, t('Hola, vi "{name}" en Livingsai y quiero más información.', { name: title }));
  const hasPlace = business && business.lat != null && business.lng != null;

  return (
    <div className="screen detail with-cta">
      <div className="detail-gallery">
        <div className="gallery-track"><img src={sized(offer.image || business?.image, 1000)} alt={title} /></div>
        <div className="gallery-overlay">
          <button className="icon-btn glass" onClick={() => back('')} aria-label={t('Volver')}><ArrowLeft size={22} /></button>
        </div>
        <span className="badge badge-yellow hero-badge"><Tag size={13} /> {t(KIND_LABEL[offer.kind] || 'Oferta')}</span>
      </div>
      <div className="detail-body">
        <h1 className="detail-title">{title}</h1>
        {offer.subtitle && <p className="detail-sub">{tr(offer, 'subtitle')}</p>}
        {offer.price && <p className="offer-price-big">{offer.price}</p>}
        {business && (
          <button className="offer-biz" onClick={() => go(`negocio/${business.id}`)}>
            <img src={sized(business.image, 160)} alt="" />
            <div><small>{t('Lo ofrece')}</small><b>{business.name}</b>{business.address && <small><MapPin size={12} /> {business.address}</small>}</div>
          </button>
        )}
        {offer.description && <><h3 className="block-title">{t('Descripción')}</h3><p className="detail-text pre-line">{tr(offer, 'description')}</p></>}
        <div className="offer-actions">
          {hasPlace && <a className="btn btn-light" href={directionsUrl(business)} target="_blank" rel="noopener noreferrer"><Navigation size={18} /> {t('Cómo llegar')}</a>}
          {offer.link && <button className="btn btn-light" onClick={() => openLink(offer.link)}>{isExternal(offer.link) ? <ExternalLink size={18} /> : null} {t('Más información')}</button>}
        </div>
      </div>
      <div className="cta-bar">
        {wa
          ? <a className="btn btn-whatsapp full big" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} /> {t('Reservar por WhatsApp')}</a>
          : business && <button className="btn btn-primary full big" onClick={() => go(`negocio/${business.id}`)}>{business.ctaLabel || t('Reservar Ahora')}</button>}
      </div>
    </div>
  );
}
