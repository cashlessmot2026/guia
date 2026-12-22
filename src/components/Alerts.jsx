import { useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { useApp } from '../context.js';
import { useLocalState } from '../lib/store.js';
import { Toggle } from './ui.jsx';

// Invitación a activar avisos: ofertas por push y avisos al pasar cerca de un aliado.
export function AlertsCard({ compact = false }) {
  const { alerts, enableAlerts, disableAlerts, t } = useApp();
  const [hidden, setHidden] = useLocalState('sax-alerts-hidden', false);
  const [busy, setBusy] = useState(false);
  const on = alerts.push || alerts.geo;
  if (!compact && (hidden || on)) return null;

  const turnOn = async () => { setBusy(true); await enableAlerts(); setBusy(false); };
  const turnOff = async () => { setBusy(true); await disableAlerts(); setBusy(false); };

  if (compact) {
    return (
      <div className="alerts-card is-compact">
        <span className="alerts-icon"><BellRing size={22} /></span>
        <div className="alerts-copy"><b>{t('Avisos de ofertas y lugares cercanos')}</b><small>{on ? t('Activados en este teléfono') : t('Desactivados')}</small></div>
        <Toggle on={on} disabled={busy} onChange={(v) => (v ? turnOn() : turnOff())} label={t('Avisos de ofertas y lugares cercanos')} />
      </div>
    );
  }
  return (
    <div className="alerts-card">
      <span className="alerts-icon"><BellRing size={26} /></span>
      <div className="alerts-copy">
        <b>{t('No te pierdas las ofertas de la isla')}</b>
        <small>{t('Activa los avisos y te contamos de promociones y negocios aliados cerca de ti.')}</small>
      </div>
      <button className="btn btn-yellow btn-sm" onClick={turnOn} disabled={busy}>{busy ? '…' : t('Activar avisos')}</button>
      <button className="install-banner-close" onClick={() => setHidden(true)} aria-label={t('Cerrar')}><X size={16} /></button>
    </div>
  );
}
