import { useEffect, useState } from 'react';
import { ArrowRight, Bell, Clock, Coffee, Download, Globe, MapPin, Menu, MessageCircle, Search, X } from 'lucide-react';
import { useApp } from '../context.js';
import { go } from '../lib/router.js';
import { sized } from '../lib/geo.js';
import { activeBanners, childrenOf, openLink } from '../lib/sections.js';
import { PlannerBanner } from '../components/MyPlans.jsx';
import IphoneNote from '../components/IphoneNote.jsx';
import { LandingCards } from '../components/LandingCards.jsx';
import { Logo } from '../components/Brand.jsx';
import { Rating, SectionTitle } from '../components/ui.jsx';
import { IMG } from '../data/seed.js';
import { useLocalState } from '../lib/store.js';
import { isIOS } from '../lib/install.js';
import { AlertsCard } from '../components/Alerts.jsx';
import { OfferStrip } from './Offers.jsx';
import { ItineraryCard } from './Itineraries.jsx';

export default function Home() {
  const { catalog, publicBusinesses, profile, openDrawer, openNotifications, openLanguage, hasNotifications, openChat, install, canInstall, canPrompt, t, tr } = useApp();
  const [installHidden, setInstallHidden] = useLocalState('sax-install-hidden', false);
  const showInstall = canInstall && !installHidden && (canPrompt || isIOS);
  const [query, setQuery] = useState('');
  const featured = catalog.places.filter((p) => p.featured);
  const recommended = featured.length ? featured : catalog.places.slice(0, 5);
  const promos = catalog.settings.priority_enabled ? publicBusinesses.filter((b) => b.level === 'Premium' || b.level === 'Prioritario') : [];
  const tiles = childrenOf(catalog.sections || [], null);
  const banners = activeBanners(catalog.banners || []);
  const heroImage = catalog.settings.hero_image || IMG.palmsBeach;
  // Itinerarios que el admin publicó en la portada (si no marcó ninguno, los 3 primeros).
  const marked = catalog.itineraries.filter((it) => it.featured);
  const landingItins = marked.length ? marked : catalog.itineraries.slice(0, 3);
  const otherItins = catalog.itineraries.filter((it) => !landingItins.includes(it));

  const search = (event) => {
    event.preventDefault();
    go(`explorar${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <div className="screen home">
      <section className="home-hero" style={{ backgroundImage: `linear-gradient(180deg, rgba(255,255,255,.94) 0%, rgba(255,255,255,.35) 22%, rgba(0,0,0,0) 40%, rgba(8,52,150,.55) 100%), url(${sized(heroImage, 1000)})` }}>
        <header className="home-top">
          <button className="icon-btn" onClick={openDrawer} aria-label={t('Abrir menú')}><Menu size={27} strokeWidth={2.4} /></button>
          <Logo variant="header" />
          <div className="home-top-right">
            <button className="icon-btn" onClick={openLanguage} aria-label={t('Idioma')}><Globe size={23} strokeWidth={2.3} /></button>
            <button className="icon-btn" onClick={openNotifications} aria-label={t('Notificaciones')}><Bell size={23} strokeWidth={2.3} fill="currentColor" />{hasNotifications && <i className="dot" />}</button>
          </div>
        </header>
        <div className="home-hero-copy">
          <h1>{t('¡Hola, {name}!', { name: profile.name || t('Viajero') })}</h1>
          <p>{t('¿Qué te gustaría hacer hoy?')}</p>
          <form className="search-pill" onSubmit={search} role="search">
            <Search size={21} strokeWidth={2.4} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('Buscar lugares, actividades...')} aria-label={t('Buscar')} />
          </form>
        </div>
      </section>

      <section className="living">
        <div className="living-head">
          <h2>{t('Living San Andrés')}</h2>
          <p>{t('Más que un souvenir, una experiencia')}</p>
        </div>
        <LandingCards items={tiles} sections={catalog.sections || []} />
      </section>

      {landingItins.length > 0 && (
        <section className="landing-itins">
          <SectionTitle icon="🧭" title={t('Elige tu itinerario')} action={t('Ver todos')} onAction={() => go('itinerarios')} />
          <p className="landing-itins-lead">{t('Planes listos para vivir la isla. Toca el que más te guste.')}</p>
          <div className="itin-list">
            {landingItins.map((it) => <ItineraryCard key={it.id} item={it} />)}
          </div>
        </section>
      )}

      {showInstall && (
        <div className="install-banner">
          <span className="install-banner-icon"><Download size={24} /></span>
          <div className="install-banner-copy"><b>{t('Lleva Livingsai en tu celular')}</b><small>{t('Ábrela como app, incluso sin internet.')}</small></div>
          <button className="btn btn-yellow btn-sm" onClick={install}>{t('Instalar app')}</button>
          <button className="install-banner-close" onClick={() => setInstallHidden(true)} aria-label={t('Cerrar')}><X size={16} /></button>
        </div>
      )}

      <IphoneNote />

      <button className="rest-banner" onClick={() => go('descanso')}>
        <span className="rest-banner-icon"><Coffee size={30} strokeWidth={2.4} /></span>
        <span className="rest-banner-copy">
          <b>{t('¿Necesitas un descanso?')}</b>
          <small>{t('Restaurantes, bares, gasolineras y más en el mapa')}</small>
        </span>
        <span className="rest-banner-go"><MapPin size={16} strokeWidth={2.6} /> {t('Ver el mapa')}</span>
      </button>

      <PlannerBanner />

      <AlertsCard />

      {banners.length > 0 && <BannerCarousel items={banners} />}

      <OfferStrip />

      <SectionTitle icon="⭐" title={t('Recomendados para ti')} action={t('Ver más')} onAction={() => go('explorar')} />
      <div className="h-scroll">
        {recommended.map((p) => (
          <button key={p.id} className="rec-card" onClick={() => go(`lugar/${p.id}`)} style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,22,60,.78)), url(${sized(p.image, 700)})` }}>
            <span className="pin-badge"><MapPin size={14} strokeWidth={2.8} /></span>
            <span className="rec-copy"><b>{p.name}</b><small>{p.tagline || p.area}</small></span>
            <Rating value={p.rating} light />
          </button>
        ))}
      </div>

      {promos.length > 0 && <>
        <SectionTitle icon="🔥" title={t('Negocios prioritarios')} action={t('Ver todos')} onAction={() => go('negocios')} />
        <PromoCarousel items={promos} />
      </>}

      {otherItins.length > 0 && <SectionTitle icon="🧭" title={t('Itinerarios para ti')} action={t('Ver todos')} onAction={() => go('itinerarios')} />}
      <div className="h-scroll">
        {otherItins.map((it) => (
          <button key={it.id} className="mini-itin" onClick={() => go(`itinerario/${it.id}`)}>
            <img src={sized(it.image, 400)} alt="" loading="lazy" />
            {it.badge && <span className={`badge badge-${it.color || 'blue'}`}>{it.badgeIcon} {tr(it, 'badge')}</span>}
            <b>{tr(it, 'title')}</b>
            <small><Clock size={13} /> {it.duration} • {t('{n} paradas', { n: it.stops.length })}</small>
          </button>
        ))}
      </div>

      <button className="help-banner" onClick={() => openChat()}>
        <div>
          <b>{t('¿Necesitas ayuda?')}</b>
          <small>{t('Pregunta a nuestro Agente Turístico')}</small>
          <span className="btn btn-yellow btn-sm">{t('Chatear ahora')} 💬</span>
        </div>
        <MessageCircle className="help-icon" size={96} strokeWidth={1.6} />
      </button>
    </div>
  );
}

export function BannerCarousel({ items }) {
  const { tr } = useApp();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (items.length < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), 6000);
    return () => clearInterval(timer);
  }, [items.length]);
  const item = items[index % items.length];
  if (!item) return null;
  const shade = item.style === 'yellow' ? 'rgba(120,80,0,.72)' : item.style === 'white' ? 'rgba(255,255,255,.92)' : 'rgba(8,52,150,.84)';
  return (
    <div className="promo">
      <button className={`promo-card banner-${item.style || 'blue'}`} onClick={() => openLink(item.link)}
        style={{ backgroundImage: `linear-gradient(90deg, ${shade} 0%, rgba(0,0,0,.05) 78%), url(${sized(item.image, 800)})` }}>
        <b>{tr(item, 'title')}</b>
        {item.subtitle && <small>{tr(item, 'subtitle')}</small>}
        {item.ctaLabel && <span className="btn btn-yellow btn-sm">{tr(item, 'ctaLabel')} <ArrowRight size={16} /></span>}
      </button>
      {items.length > 1 && <div className="dots">{items.map((b, i) => <button key={b.id} className={i === index % items.length ? 'active' : ''} onClick={() => setIndex(i)} aria-label={`${i + 1}`} />)}</div>}
    </div>
  );
}

export function PromoCarousel({ items }) {
  const { t } = useApp();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (items.length < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), 5000);
    return () => clearInterval(timer);
  }, [items.length]);
  const item = items[index % items.length];
  if (!item) return null;
  return (
    <div className="promo">
      <button className="promo-card" onClick={() => go(`negocio/${item.id}`)} style={{ backgroundImage: `linear-gradient(90deg, rgba(0,25,70,.82) 0%, rgba(0,25,70,.25) 70%), url(${sized(item.image, 800)})` }}>
        <span className="badge badge-yellow">{item.level === 'Premium' ? '👑 Premium' : `🔥 ${t('Negocios prioritarios')}`}</span>
        <b>{item.name}</b>
        <small>{item.tagline}</small>
        <span className="btn btn-yellow btn-sm">{item.ctaLabel || t('Reservar Ahora')} <ArrowRight size={16} /></span>
      </button>
      {items.length > 1 && <div className="dots">{items.map((b, i) => <button key={b.id} className={i === index % items.length ? 'active' : ''} onClick={() => setIndex(i)} aria-label={b.name} />)}</div>}
    </div>
  );
}
