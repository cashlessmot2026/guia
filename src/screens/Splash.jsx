import { ArrowRight, Download } from 'lucide-react';
import { isIOS } from '../lib/install.js';
import { useApp } from '../context.js';
import { Logo } from '../components/Brand.jsx';
import DevContact from '../components/DevContact.jsx';
import { LANGS } from '../lib/i18n.js';
import { IMG } from '../data/seed.js';
import { MEDIA_KEYS, savedImage } from '../lib/siteMedia.js';

export default function Splash({ onStart }) {
  const { catalog, t, lang, setLang, install, canInstall, canPrompt } = useApp();
  const background = savedImage(catalog.settings, MEDIA_KEYS.splash) || IMG.dock;
  return (
    <div className="splash" style={{ backgroundImage: `linear-gradient(180deg, rgba(11,79,216,.94) 0%, rgba(22,104,240,.6) 38%, rgba(0,0,0,0) 62%, rgba(11,40,110,.55) 100%), url(${background})` }}>
      <div className="splash-top">
        <Logo variant="splash" />
        <p className="splash-claim">{t('Living San Andrés')}</p>
        <p className="splash-sub">{t('Más que un souvenir, una experiencia')}</p>
      </div>
      <div className="splash-bottom">
        <div className="splash-langs" role="radiogroup" aria-label={t('Elige tu idioma')}>
          {LANGS.map((l) => (
            <button key={l.code} role="radio" aria-checked={lang === l.code} className={lang === l.code ? 'active' : ''} onClick={() => setLang(l.code)}>
              <span>{l.flag}</span>{l.label}
            </button>
          ))}
        </div>
        <div className="splash-pill">{t('Tu guía para vivir San Andrés Islas')}</div>
        <button className="btn btn-yellow splash-cta" onClick={onStart}>{t('Comenzar')} <ArrowRight size={24} strokeWidth={2.6} /></button>
        {canInstall && (canPrompt || isIOS) && <button className="splash-install" onClick={install}><Download size={18} /> {t('Instalar app')}</button>}
        <DevContact compact />
      </div>
    </div>
  );
}
