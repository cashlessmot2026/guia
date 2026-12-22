import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { AppContext } from './context.js';
import { useRoute, go } from './lib/router.js';
import { readStore, saveStore, useLocalState } from './lib/store.js';
import { checkIsAdmin, fallbackCatalog, fetchCatalog, saveClientPlan, subscribeCatalog } from './lib/api.js';
import { pagePath, track, visitorId } from './lib/analytics.js';
import { supabase } from './lib/supabase.js';
import { buildAgentReply, WELCOME } from './lib/agent.js';
import { detectLang, makeT, makeTr, localeOf } from './lib/i18n.js';
import { isIOS, useInstall } from './lib/install.js';
import { BottomNav, SiteFooter } from './components/ui.jsx';
import { ChatAgent, Drawer, InstallHelp, LanguageSheet, Notifications } from './components/Overlays.jsx';
import Splash from './screens/Splash.jsx';
import Home from './screens/Home.jsx';
import { CustomBuilder, ItineraryDetail, Itineraries } from './screens/Itineraries.jsx';
import { BusinessDetail, Businesses } from './screens/Businesses.jsx';
import { Explore, Favorites, PlaceDetail, Reservations } from './screens/Explore.jsx';
import Trip from './screens/Trip.jsx';
import SectionPage from './screens/Section.jsx';
import { OfferDetail } from './screens/Offers.jsx';
import PromoScreen from './components/PromoScreen.jsx';
import { pickPromoScreen } from './lib/promo.js';
import { currentPushSubscription, disablePush, enablePush } from './lib/marketing.js';
import { useGeofences } from './lib/useGeofences.js';
import { buildStopIndex } from './lib/stops.js';
import { restIcon } from './lib/siteMedia.js';

const loadMap = () => import('./screens/RouteMap.jsx');
const loadAdmin = () => import('./screens/Admin.jsx');
const loadRest = () => import('./screens/RestMap.jsx');
const loadKriol = () => import('./screens/Kriol.jsx');
const loadPlanner = () => import('./screens/Planner.jsx');
const RouteMap = lazy(loadMap);
const Admin = lazy(loadAdmin);
const RestMap = lazy(loadRest);
const Kriol = lazy(loadKriol);
const Planner = lazy(loadPlanner);

const NAV_SCREENS = { inicio: 'inicio', itinerarios: 'itinerarios', viaje: 'viaje', explorar: 'inicio', negocios: 'inicio', favoritos: 'viaje', reservas: 'viaje', seccion: 'inicio', descanso: 'inicio', kriol: 'inicio' };
const WEB_NAV_SCREENS = { mapa: 'mapa', itinerario: 'itinerarios', crear: 'itinerarios', plan: 'itinerarios', lugar: 'inicio', negocio: 'inicio', oferta: 'inicio' };
const EMPTY_TRIP = { stops: [] };

function showSplashInitially() {
  try { return !sessionStorage.getItem('sax-splash') && !window.location.hash.replace(/^#\/?/, ''); } catch { return true; }
}

export default function App() {
  const route = useRoute();
  const [catalog, setCatalog] = useState(() => readStore('sax-catalog', null) || fallbackCatalog());
  const [dbStatus, setDbStatus] = useState('cargando');
  const [online, setOnline] = useState(() => navigator.onLine);
  const [splash, setSplash] = useState(showSplashInitially);
  const [trip, setTrip] = useLocalState('sax-trip', EMPTY_TRIP);
  const [favorites, setFavorites] = useLocalState('sax-favorites', []);
  const [reservations, setReservations] = useLocalState('sax-reservations', []);
  const [plans, setPlans] = useLocalState('sax-plans', []);
  const [profile, setProfile] = useLocalState('sax-profile', { name: '' });
  const [lang, setLang] = useLocalState('sax-lang', detectLang());
  const siteTexts = catalog.settings?.site_texts;
  const t = useMemo(() => makeT(lang, siteTexts), [lang, siteTexts]);
  const tr = useMemo(() => makeTr(lang), [lang]);
  const locale = localeOf(lang);
  const [offlineReady, setOfflineReady] = useLocalState('sax-offline', null);
  const [seenNotifs, setSeenNotifs] = useLocalState('sax-notifs-seen', '');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([{ from: 'bot', text: WELCOME }]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [installHelp, setInstallHelp] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { canPrompt, installed, promptInstall } = useInstall();
  const [toast, setToast] = useState('');
  const [session, setSession] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userPos, setUserPos] = useState(null);

  const reload = useCallback(async () => {
    try {
      const data = await fetchCatalog();
      setCatalog(data);
      saveStore('sax-catalog', data);
      setDbStatus('ok');
    } catch (error) {
      console.warn('[Supabase] usando datos locales:', error?.message || error);
      setDbStatus('local');
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => (dbStatus === 'ok' ? subscribeCatalog(reload) : undefined), [dbStatus, reload]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session)).finally(() => setSessionReady(true));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    let alive = true;
    if (!session) { setIsAdmin(false); return undefined; }
    checkIsAdmin().then((value) => { if (alive) { setIsAdmin(value); if (value) reload(); } });
    return () => { alive = false; };
  }, [session, reload]);

  useEffect(() => {
    const on = () => { setOnline(true); reload(); };
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, [reload]);

  // Ubicación aproximada solo si el usuario ya concedió el permiso (sin preguntar al abrir).
  useEffect(() => {
    navigator.permissions?.query({ name: 'geolocation' }).then((status) => {
      if (status.state === 'granted') navigator.geolocation.getCurrentPosition((pos) => setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }), () => {});
    }).catch(() => {});
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    setChatOpen(false);
    setDrawerOpen(false);
    setNotifOpen(false);
  }, [route.key]);

  // Analítica: cuenta cada pantalla que abre un visitante. Quien inició sesión
  // (el administrador) no se cuenta para no inflar las cifras.
  const visitorOn = sessionReady && !session;
  const page = pagePath(route);
  useEffect(() => {
    if (visitorOn && route.name !== 'admin') track('view', { path: page, lang });
    // El idioma se guarda con la visita, pero cambiarlo no es una visita nueva.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, visitorOn]);
  const record = (event) => { if (visitorOn) track(event, { path: page, lang }); };
  const recordAt = (event, path) => { if (visitorOn) track(event, { path, lang }); };

  // Notificación push tocada: la app se abre con ?src=push. Se cuenta y se limpia el enlace.
  useEffect(() => {
    if (route.query.get('src') !== 'push') return;
    if (visitorOn) track('push_open', { path: page, lang });
    const q = new URLSearchParams(route.query);
    q.delete('src');
    const path = window.location.hash.replace(/^#\/?/, '').split('?')[0];
    go(`${path}${q.toString() ? `?${q}` : ''}`, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.key, visitorOn]);

  // Banner de pantalla completa al abrir la app (una vez por sesión y hasta el
  // máximo de veces por persona que eligió el admin). Luego se ve la portada.
  const [promo, setPromo] = useState(null);
  const promoChecked = useRef(false);
  const appStart = useRef(Date.now());
  useEffect(() => {
    if (promoChecked.current || dbStatus === 'cargando' || !sessionReady) return undefined;
    promoChecked.current = true;
    let shown = false;
    let alive = true;
    try { if (sessionStorage.getItem('sax-promo-done')) return undefined; } catch { /* sin almacenamiento */ }
    if (session || route.name === 'admin' || route.query.get('src') === 'push' || Date.now() - appStart.current > 10000) return undefined;
    const views = readStore('sax-promo-views', {});
    const pick = pickPromoScreen(catalog.promoScreens, views);
    if (!pick) return undefined;
    const show = () => {
      if (shown || !alive) return;
      shown = true;
      saveStore('sax-promo-views', { ...views, [pick.id]: (views[pick.id] || 0) + 1 });
      try { sessionStorage.setItem('sax-promo-done', '1'); } catch { /* sin almacenamiento */ }
      setPromo(pick);
      track('promo_view', { path: `banner/${pick.id}`, lang });
    };
    // Espera a que cargue la imagen para que el tiempo en pantalla sea real.
    const wide = window.matchMedia?.('(min-width: 900px) and (orientation: landscape)').matches && pick.imageWide;
    if (/\.(mp4|webm|mov)(\?|$)/i.test(pick.image)) show();
    else {
      const img = new Image();
      img.onload = show;
      img.src = wide || pick.image;
    }
    const giveUp = setTimeout(() => { alive = false; }, 5000);
    return () => clearTimeout(giveUp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dbStatus, sessionReady]);
  const closePromo = (reason) => {
    if (reason === 'skip' && promo) track('promo_skip', { path: `banner/${promo.id}`, lang });
    setPromo(null);
  };

  // Avisos: notificaciones push (ofertas) y geocercas (negocios cercanos).
  const [geoAlerts, setGeoAlerts] = useLocalState('sax-geo-alerts', false);
  const [pushOn, setPushOn] = useState(false);
  const [nearby, setNearby] = useState([]);
  useEffect(() => { currentPushSubscription().then((sub) => setPushOn(!!sub)).catch(() => {}); }, []);
  useGeofences({
    enabled: geoAlerts && !session,
    fences: catalog.geofences,
    businesses: catalog.businesses,
    onPosition: (pos) => setUserPos({ lat: pos.lat, lng: pos.lng }),
    onAlert: (fence, business, url) => {
      recordAt('geo_alert', `geo/${fence.id}`);
      setNearby((list) => [{ id: `geo-${fence.id}-${Date.now()}`, icon: '📍', title: fence.title, text: fence.body || business?.tagline || '', path: url || null }, ...list].slice(0, 5));
      if (document.visibilityState === 'visible') notify(fence.title);
    },
  });
  const enableAlerts = async () => {
    let ok = false;
    try { await enablePush(lang); setPushOn(true); ok = true; recordAt('push_optin', 'push'); }
    catch (error) {
      if (error?.message === 'denied') notify(t('Permite las notificaciones en tu navegador para recibir avisos'));
      else if (error?.message === 'unsupported') notify(isIOS ? t('En iPhone, instala primero la app (Compartir → Añadir a inicio)') : t('Tu navegador no permite notificaciones'));
      else console.warn('[Push]', error);
    }
    if (navigator.geolocation) {
      await new Promise((resolve) => navigator.geolocation.getCurrentPosition(
        (pos) => { setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setGeoAlerts(true); ok = true; resolve(); },
        () => resolve(), { enableHighAccuracy: true, timeout: 20000 },
      ));
    }
    if (ok) notify(t('¡Listo! Te avisaremos de ofertas y aliados cercanos'));
  };
  const disableAlerts = async () => {
    setGeoAlerts(false);
    try { await disablePush(); } catch { /* ya estaba desactivado */ }
    setPushOn(false);
    notify(t('Avisos desactivados'));
  };

  // Los itinerarios por días viven en el teléfono; una copia va a Supabase para
  // el Panel Admin. Si no hay conexión se envía al recuperarla.
  useEffect(() => {
    const pending = plans.filter((p) => p.dirty);
    if (!pending.length || !online || !visitorOn || import.meta.env.DEV) return undefined;
    const timer = setTimeout(() => pending.forEach(async (p) => {
      try {
        await saveClientPlan(p, visitorId());
        setPlans((list) => list.map((x) => (x.id === p.id && x.updatedAt === p.updatedAt ? { ...x, dirty: false } : x)));
      } catch (error) { console.warn('[Itinerario] no se pudo enviar la copia:', error?.message || error); }
    }), 1500);
    return () => clearTimeout(timer);
  }, [plans, online, visitorOn, setPlans]);
  const savePlan = (plan, isNew = false) => {
    const next = { ...plan, dirty: true, updatedAt: new Date().toISOString() };
    setPlans((list) => (list.some((p) => p.id === plan.id) ? list.map((p) => (p.id === plan.id ? next : p)) : [next, ...list].slice(0, 20)));
    if (isNew) record('plan');
  };
  const deletePlan = (id) => setPlans((list) => list.filter((p) => p.id !== id));

  // Precarga el mapa en segundo plano para que también quede disponible sin conexión.
  useEffect(() => {
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 2500));
    idle(() => { loadMap().catch(() => {}); });
  }, []);

  const notify = useCallback((text) => {
    setToast(text);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(''), 2800);
  }, []);

  // Lugares, puntos del mapa de descanso y aliados: cualquiera puede ser parada de un itinerario.
  const placesById = useMemo(() => buildStopIndex({
    places: catalog.places, restPoints: catalog.restPoints || [], restCategories: catalog.restCategories || [], businesses: catalog.businesses,
    iconFor: (r) => restIcon(catalog.settings, r.id, r.categoryId),
  }), [catalog.places, catalog.restPoints, catalog.restCategories, catalog.businesses, catalog.settings]);
  const publicBusinesses = useMemo(() => catalog.businesses.filter((b) => b.active).sort((a, b) => (a.priority ?? 100) - (b.priority ?? 100)), [catalog.businesses]);

  const startItinerary = (it) => {
    setTrip({ itineraryId: it.id, title: it.title, duration: it.duration, image: it.image, rating: it.rating, stops: it.stops.filter((id) => placesById[id]).map((id) => ({ id, done: false })), started: false });
    record('preset_route');
    notify(t('Itinerario agregado a Mi Ruta'));
    go('mapa');
  };
  const startCustom = (title, ids) => {
    setTrip({ itineraryId: null, title, duration: 'A tu ritmo', image: placesById[ids[0]]?.image, rating: null, stops: ids.map((id) => ({ id, done: false })), started: false });
    record('custom_route');
    notify(t('Tu ruta personalizada está lista'));
    go('mapa');
  };
  const addStop = (id) => {
    if (trip.stops.some((s) => s.id === id)) { notify(t('Ya está en tu ruta')); return; }
    setTrip((prev) => ({ ...prev, title: prev.title || t('Mi ruta personalizada'), duration: prev.duration || '', image: prev.image || placesById[id]?.image, stops: [...(prev.stops || []), { id, done: false }] }));
    notify(t('{name} agregado a tu ruta', { name: placesById[id]?.name || t('Lugar') }));
  };
  const completeStop = (id) => {
    setTrip((prev) => {
      const stops = prev.stops.map((s) => (s.id === id ? { ...s, done: true } : s));
      const next = stops.find((s) => !s.done);
      const nextPlace = next && placesById[next.id];
      const message = next
        ? `${t('¡Parada cumplida: {a}! Bebe agua, busca sombra y reaplica protector solar. Tu siguiente destino es {b}.', { a: placesById[id]?.name, b: nextPlace?.name })}${lang === 'es' && nextPlace?.tip ? ` ${nextPlace.tip}` : ''}`
        : '';
      return { ...prev, stops, message, started: !!next, finishedAt: next ? null : new Date().toISOString() };
    });
  };
  const toggleFavorite = (key) => {
    setFavorites((list) => (list.includes(key) ? list.filter((k) => k !== key) : [key, ...list]));
    notify(favorites.includes(key) ? t('Quitado de favoritos') : t('Guardado en favoritos'));
  };
  const addReservation = (record) => setReservations((list) => [record, ...list].slice(0, 100));
  const sendChat = (text) => {
    const reply = buildAgentReply(text, { places: catalog.places, businesses: catalog.businesses, trip });
    setChatHistory((h) => [...h, { from: 'user', text }, { from: 'bot', text: reply }].slice(-40));
  };
  const openChat = (question) => { setChatOpen(true); if (question) sendChat(question); };
  // Con el aviso de Chrome listo abre directamente el diálogo "Instalar app";
  // si aún no llega (o es iPhone), abre la hoja de instalación.
  const install = async () => {
    if (canPrompt) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') return;
      if (outcome) return; // el usuario dijo que no: no insistir
    }
    setInstallHelp(true);
  };
  useEffect(() => {
    const done = () => { setInstallHelp(false); track('install', { lang }); notify(t('¡Livingsai quedó instalada en tu teléfono!')); };
    window.addEventListener('sax-installed', done);
    return () => window.removeEventListener('sax-installed', done);
  }, [notify, t, lang]);

  const notifications = useMemo(() => {
    const items = [];
    const next = trip.stops?.find((s) => !s.done);
    if (trip.started && next) items.push({ id: `trip-${next.id}`, icon: '🧭', title: t('Recorrido en curso'), text: t('Tu siguiente parada es {name}.', { name: placesById[next.id]?.name }), path: 'mapa' });
    if (catalog.settings.priority_enabled) publicBusinesses.filter((b) => b.level === 'Premium' || b.level === 'Prioritario').slice(0, 3)
      .forEach((b) => items.push({ id: `biz-${b.id}`, icon: '🔥', title: b.name, text: b.tagline, path: `negocio/${b.id}` }));
    nearby.forEach((n) => items.push(n));
    items.push({ id: 'tip-sun', icon: '🌞', title: t('Consejo de tu guía'), text: t('Lleva agua, gorra y protector solar. Haz pausas a la sombra.'), path: null });
    return items;
  }, [trip, placesById, publicBusinesses, catalog.settings.priority_enabled, nearby, t]);
  const notifSignature = notifications.map((n) => n.id).join('|');

  const ctx = {
    catalog, placesById, publicBusinesses, dbStatus, online, reload, notify,
    plans, savePlan, deletePlan,
    trip, setTrip, startItinerary, startCustom, addStop, completeStop,
    favorites, toggleFavorite, isFavorite: (key) => favorites.includes(key),
    reservations, addReservation, profile, setProfile, offlineReady, setOfflineReady, userPos,
    openChat, openDrawer: () => setDrawerOpen(true), openLanguage: () => setLangOpen(true),
    openNotifications: () => { setNotifOpen(true); setSeenNotifs(notifSignature); },
    hasNotifications: seenNotifs !== notifSignature, install, canInstall: !installed, canPrompt, promptInstall, session, isAdmin,
    lang, setLang, t, tr, locale,
    alerts: { push: pushOn, geo: geoAlerts }, enableAlerts, disableAlerts,
  };

  const startApp = () => {
    try { sessionStorage.setItem('sax-splash', '1'); } catch { /* sin almacenamiento */ }
    setSplash(false);
  };

  let screen;
  switch (route.name) {
    case 'itinerarios': screen = <Itineraries />; break;
    case 'itinerario': screen = <ItineraryDetail id={route.param} />; break;
    case 'crear': screen = <CustomBuilder key={route.key} fromId={route.query.get('from')} />; break;
    case 'plan': screen = <Planner key={route.param || 'nuevo'} id={route.param} />; break;
    case 'mapa': screen = <RouteMap />; break;
    case 'viaje': screen = <Trip />; break;
    case 'negocios': screen = <Businesses />; break;
    case 'negocio': screen = <BusinessDetail key={route.param} id={route.param} />; break;
    case 'lugar': screen = <PlaceDetail id={route.param} />; break;
    case 'explorar': screen = <Explore query={route.query} />; break;
    case 'favoritos': screen = <Favorites />; break;
    case 'reservas': screen = <Reservations />; break;
    case 'admin': screen = <Admin />; break;
    case 'seccion': screen = <SectionPage key={route.param} id={route.param} />; break;
    case 'descanso': screen = <RestMap key={route.key} query={route.query} />; break;
    case 'kriol': screen = <Kriol key={route.key} query={route.query} />; break;
    case 'oferta': screen = <OfferDetail key={route.param} id={route.param} onSeen={(id) => recordAt('offer_view', `oferta/${id}`)} />; break;
    default: screen = <Home />;
  }
  const navTab = NAV_SCREENS[route.name];
  // En PC la barra de navegación y el pie de página se ven en casi todas las pantallas.
  const webNavTab = navTab || WEB_NAV_SCREENS[route.name];
  const withChrome = route.name !== 'admin';

  return (
    <AppContext.Provider value={ctx}>
      <div className="app-frame">
        <div className={`app ${navTab ? 'has-nav' : ''}`}>
          {splash ? <Splash onStart={startApp} /> : <>
            {!online && <div className="offline-bar"><WifiOff size={15} /> {t('Sin conexión · mostrando datos guardados')}</div>}
            <main key={route.name + (route.param || '')} className="screen-anim"><Suspense fallback={<div className="screen-loading"><span /></div>}>{screen}</Suspense></main>
            {withChrome && route.name !== 'mapa' && <SiteFooter desktopOnly={!navTab} />}
            {withChrome && <BottomNav active={webNavTab} desktopOnly={!navTab} />}
          </>}
          <ChatAgent open={chatOpen} history={chatHistory} onSend={sendChat} onClose={() => setChatOpen(false)} />
          <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onLanguage={() => setLangOpen(true)} />
          <LanguageSheet open={langOpen} onClose={() => setLangOpen(false)} />
          <Notifications open={notifOpen} onClose={() => setNotifOpen(false)} items={notifications} />
          <InstallHelp open={installHelp} onClose={() => setInstallHelp(false)} />
          {toast && <div className="toast" role="status">{toast}</div>}
          {promo && <PromoScreen promo={promo} onDone={closePromo} onClick={() => track('promo_click', { path: `banner/${promo.id}`, lang })} />}
        </div>
      </div>
    </AppContext.Provider>
  );
}
