import { Mail, MessageCircle } from 'lucide-react';
import { DEV_CONTACT } from '../config.js';
import { useApp } from '../context.js';
import { whatsappUrl } from '../lib/geo.js';

// Datos del desarrollador y contacto para publicidad y negocios.
// Se muestra en el pie de página y, en versión compacta, en la pantalla de bienvenida.
export default function DevContact({ compact = false }) {
  const { t } = useApp();
  const wa = whatsappUrl(DEV_CONTACT.whatsapp, t('Hola, vi Livingsai y quiero información sobre publicidad y negocios.'));
  return (
    <section className={`dev-contact ${compact ? 'is-compact' : ''}`} aria-label={t('Publicidad y negocios')}>
      <div className="dev-contact-copy">
        <b>{t('Publicidad y negocios')}</b>
        <span>{t('Contacta al desarrollador de Livingsai')}</span>
      </div>
      <div className="dev-contact-actions">
        <a className="btn btn-sm btn-whatsapp" href={wa} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${DEV_CONTACT.phoneLabel}`}>
          <MessageCircle size={18} /> {compact ? 'WhatsApp' : DEV_CONTACT.phoneLabel}
        </a>
        <a className="dev-contact-mail" href={`mailto:${DEV_CONTACT.email}`}><Mail size={17} /> {DEV_CONTACT.email}</a>
      </div>
    </section>
  );
}
