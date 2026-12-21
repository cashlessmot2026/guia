import { useEffect, useRef, useState } from 'react';
import { CalendarDays, Check, Coffee, Compass, Crown, Download, Globe, Heart, House, Languages, Map as MapIcon, MessageCircle, Route, Send, Share, Store, X } from 'lucide-react';
import { useApp } from '../context.js';
import { go } from '../lib/router.js';
import { LANGS } from '../lib/i18n.js';
import { Logo } from './Brand.jsx';
import { Sheet } from './ui.jsx';
import { isInAppBrowser, isIOS } from '../lib/install.js';

export function ChatAgent({ open, history, onSend, onClose }) {
  const { t } = useApp();
  const [text, setText] = useState('');
  const listRef = useRef(null);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [history, open]);
  if (!open) return null;
  const submit = (event) => {
    event.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  };
  const suggestions = ['¿Qué hago en un día?', 'Playas y snorkel', 'Comida raizal', 'Plan en familia', 'Consejos para el sol'];
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet chat-sheet" role="dialog" aria-modal="true" aria-label={t('Asistente Turístico')} onClick={(event) => event.stopPropagation()}>
        <div className="chat-head">
          <span className="chat-avatar"><MessageCircle size={24} /></span>
          <div><b>{t('Asistente Turístico')}</b><small>{t('Tu guía de San Andrés · en línea')}</small></div>
          <button className="icon-btn glass" onClick={onClose} aria-label={t('Cerrar')}><X size={20} /></button>
        </div>
        <div className="chat-list" ref={listRef}>
          {history.map((item, index) => <div key={index} className={`bubble ${item.from}`}>{item.text}</div>)}
        </div>
        <div className="chat-suggestions">{suggestions.map((s) => <button key={s} onClick={() => onSend(s)}>{s}</button>)}</div>
        <form className="chat-compose" onSubmit={submit}>
          <input value={text} onChange={(event) => setText(event.target.value)} placeholder={t('Pregúntale a tu guía...')} aria-label={t('Pregúntale a tu guía...')} />
          <button className="btn-round" aria-label={t('Enviar')}><Send size={18} /></button>
        </form>
        <p className="chat-note">{t('El asistente responde en español. Confirma horarios y estado del mar con operadores locales.')}</p>
      </div>
    </div>
  );
}

export function Drawer({ open, onClose, onLanguage }) {
  const { install, canInstall, isAdmin, t, lang } = useApp();
  if (!open) return null;
  const link = (path) => () => { onClose(); go(path); };
  const items = [
    ['Inicio', House, ''], ['Planea tu viaje por días', CalendarDays, 'plan'], ['¿Necesitas un descanso?', Coffee, 'descanso'], ['Traductor Kriol', Languages, 'kriol'], ['Explorar lugares', Compass, 'explorar'], ['Itinerarios', Route, 'itinerarios'],
    ['Mi Ruta', MapIcon, 'mapa'], ['Negocios aliados', Store, 'negocios'], ['Mis favoritos', Heart, 'favoritos'], ['Mis reservas', CalendarDays, 'reservas'],
  ];
  const current = LANGS.find((l) => l.code === lang);
  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" onClick={(event) => event.stopPropagation()} aria-label="Menu">
        <div className="drawer-brand"><Logo variant="drawer" /><button className="icon-btn glass" onClick={onClose} aria-label={t('Cerrar')}><X size={20} /></button></div>
        <nav>{items.map(([label, Icon, path]) => <button key={label} onClick={link(path)}><Icon size={21} />{t(label)}</button>)}</nav>
        <div className="drawer-foot">
          <button onClick={() => { onClose(); onLanguage(); }}><Globe size={20} />{t('Idioma')}: {current?.flag} {current?.label}</button>
          {canInstall && <button onClick={() => { onClose(); install(); }}><Download size={20} />{t('Instalar aplicación')}</button>}
          <button onClick={link('admin')}><Crown size={20} />{isAdmin ? t('Panel Admin') : t('Acceso administrador')}</button>
          <small>Livingsai · v3.8</small>
        </div>
      </aside>
    </div>
  );
}

export function LanguageSheet({ open, onClose }) {
  const { t, lang, setLang } = useApp();
  return (
    <Sheet open={open} onClose={onClose} title={t('Elige tu idioma')}>
      <div className="lang-list">
        {LANGS.map((l) => (
          <button key={l.code} className={lang === l.code ? 'active' : ''} onClick={() => { setLang(l.code); onClose(); }}>
            <span className="lang-flag">{l.flag}</span><b>{l.label}</b>{lang === l.code && <Check size={20} />}
          </button>
        ))}
      </div>
    </Sheet>
  );
}

export function Notifications({ open, onClose, items }) {
  const { t } = useApp();
  return (
    <Sheet open={open} onClose={onClose} title={t('Notificaciones')}>
      <div className="notif-list">
        {items.length === 0 && <p className="muted center">{t('No tienes notificaciones nuevas.')}</p>}
        {items.map((item) => (
          <button key={item.id} className="notif" onClick={() => { onClose(); item.path != null && go(item.path); }}>
            <span className="notif-icon">{item.icon}</span>
            <div><b>{item.title}</b><small>{item.text}</small></div>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

export function InstallHelp({ open, onClose }) {
  const { t, canInstall, canPrompt, promptInstall } = useApp();
  const [waitedLong, setWaitedLong] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!open || canPrompt) return undefined;
    setWaitedLong(false);
    const timer = setTimeout(() => setWaitedLong(true), 6000);
    return () => clearTimeout(timer);
  }, [open, canPrompt]);

  const installNow = async () => {
    const outcome = await promptInstall();
    if (outcome) onClose();
  };
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(window.location.href.split('#')[0]); setCopied(true); } catch { /* sin portapapeles */ }
  };

  let body;
  if (!canInstall) {
    body = <p className="install-lead"><Check size={18} /> {t('Ya estás usando Livingsai como app instalada.')}</p>;
  } else if (isInAppBrowser) {
    body = (<>
      <p className="install-lead">{t('Este navegador no permite instalar apps. Abre esta página en Chrome (Android) o Safari (iPhone).')}</p>
      <button className="btn btn-primary full" onClick={copyLink}>{copied ? t('Enlace copiado') : t('Copiar enlace')}</button>
    </>);
  } else if (isIOS) {
    body = (<>
      <p className="install-lead">{t('En iPhone la app se instala desde Safari en 3 pasos:')}</p>
      <div className="install-step"><b>1.</b> {t('Toca el botón Compartir')} <Share size={16} /></div>
      <div className="install-step"><b>2.</b> {t('Elige “Añadir a pantalla de inicio”.')}</div>
      <div className="install-step"><b>3.</b> {t('Toca “Añadir”. ¡Listo!')}</div>
    </>);
  } else {
    body = (<>
      <p className="install-lead">{t('Instálala gratis: abre más rápido, ocupa poco espacio y funciona sin internet.')}</p>
      <button className="btn btn-yellow full install-now" onClick={installNow} disabled={!canPrompt}>
        <Download size={22} /> {canPrompt ? t('Instalar app') : t('Preparando instalación…')}
      </button>
      {!canPrompt && waitedLong && (
        <div className="install-step">{t('Si el botón no se activa, abre el menú ⋮ de Chrome y toca “Instalar aplicación”.')}</div>
      )}
    </>);
  }

  return (
    <Sheet open={open} onClose={onClose} title={t('Instalar la app')}>
      <div className="install-help">
        <div className="install-logo"><Logo variant="install" /></div>
        {body}
      </div>
    </Sheet>
  );
}
