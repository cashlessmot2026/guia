import { useState } from 'react';
import { ArrowRight, CalendarDays, Check, Clock, Download, Heart, MapPin, MessageCircle, Pencil, Smartphone } from 'lucide-react';
import { useApp } from '../context.js';
import { go } from '../lib/router.js';
import { sized } from '../lib/geo.js';
import { downloadOffline } from '../lib/offline.js';
import IphoneNote from '../components/IphoneNote.jsx';
import { MyPlans, PlannerBanner } from '../components/MyPlans.jsx';
import { PageHeader } from '../components/ui.jsx';
import { AlertsCard } from '../components/Alerts.jsx';

export default function Trip() {
  const { profile, setProfile, plans, trip, placesById, catalog, openChat, notify, install, canInstall, offlineReady, setOfflineReady, t } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name || '');
  const [progress, setProgress] = useState(null);
  const stops = trip.stops.map((s) => placesById[s.id]).filter(Boolean);
  const done = trip.stops.filter((s) => s.done).length;

  const saveName = (event) => {
    event.preventDefault();
    setProfile({ ...profile, name: name.trim() });
    setEditing(false);
  };

  const offline = async () => {
    if (progress != null) return;
    setProgress(0);
    try {
      const images = [...catalog.places.map((p) => p.image), ...catalog.itineraries.map((i) => i.image), ...catalog.businesses.flatMap((b) => [b.image, ...(b.gallery || [])])];
      await downloadOffline(images, setProgress);
      setOfflineReady(new Date().toISOString());
      notify(t('Mapa y fotos guardados para usar sin conexión'));
    } catch (error) {
      notify(t('No se pudo descargar el mapa'));
    } finally {
      setProgress(null);
    }
  };

  const initial = (profile.name || 'V').trim().charAt(0).toUpperCase();

  return (
    <div className="screen trip">
      <PageHeader title={t('Mi Viaje')} />
      <div className="profile">
        <div className="avatar">{initial}</div>
        {editing ? (
          <form onSubmit={saveName} className="name-form">
            <input autoFocus value={name} onChange={(event) => setName(event.target.value)} maxLength={30} aria-label={t('Tu nombre')} placeholder={t('Tu nombre')} />
            <button className="btn-round" aria-label={t('Guardar nombre')}><Check size={18} /></button>
          </form>
        ) : (
          <div>
            <h2>{t('Hola, {name}', { name: profile.name || t('Viajero') })} <button className="icon-btn tiny" onClick={() => setEditing(true)} aria-label={t('Editar nombre')}><Pencil size={15} /></button></h2>
            <p>{t('Tu aventura en San Andrés')}</p>
          </div>
        )}
      </div>

      <div className="current-route">
        <div>
          <b className="cr-label">{t('Tu Ruta Actual')}</b>
          {stops.length ? <>
            <b className="cr-title">{trip.title}</b>
            <small><Clock size={14} /> {t('{n} paradas', { n: stops.length })} • {t(trip.duration || 'A tu ritmo')}{done ? ` · ${t('{n} cumplidas', { n: done })}` : ''}</small>
            <button className="btn btn-primary btn-sm" onClick={() => go('mapa')}>{t('Ver mi ruta')} <ArrowRight size={16} /></button>
          </> : <>
            <b className="cr-title">{t('Aún no tienes ruta')}</b>
            <small><MapPin size={14} /> {t('Elige un plan para empezar')}</small>
            <button className="btn btn-primary btn-sm" onClick={() => go('itinerarios')}>{t('Elegir itinerario')} <ArrowRight size={16} /></button>
          </>}
        </div>
        <img src={sized(trip.image || stops[0]?.image || catalog.itineraries[0]?.image, 400)} alt="" />
      </div>

      {plans.length ? <MyPlans /> : <PlannerBanner />}

      <div className="tile-grid">
        <button className="tile" onClick={() => go('favoritos')}><span className="tile-icon red"><Heart size={26} fill="#ff3b5c" stroke="#ff3b5c" /></span>{t('Mis Favoritos')}</button>
        <button className="tile" onClick={() => go('reservas')}><span className="tile-icon blue"><CalendarDays size={26} /></span>{t('Mis Reservas')}</button>
        <button className="tile" onClick={offline}>
          <span className="tile-icon teal"><Download size={26} /></span>
          {progress != null ? t('Descargando {n}%', { n: progress }) : t('Mapa Offline')}
          {offlineReady && progress == null && <small className="tile-note">{t('Guardado ✓')}</small>}
        </button>
        <button className="tile" onClick={() => openChat()}><span className="tile-icon blue"><MessageCircle size={26} /></span>{t('Asistente IA')}</button>
      </div>

      <button className="help-banner" onClick={() => openChat()}>
        <div>
          <b>{t('¿Necesitas ayuda?')}</b>
          <small>{t('Pregunta a nuestro Agente Turístico')}</small>
          <span className="btn btn-yellow btn-sm">{t('Chatear ahora')} 💬</span>
        </div>
        <MessageCircle className="help-icon" size={96} strokeWidth={1.6} />
      </button>

      <AlertsCard compact />
      {canInstall && <button className="install-row" onClick={install}><Smartphone size={20} /> {t('Instalar Livingsai en tu teléfono')} <ArrowRight size={16} /></button>}
      <IphoneNote />
    </div>
  );
}
