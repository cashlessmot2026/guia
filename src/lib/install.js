// Instalación de la PWA.
// Chrome/Edge/Samsung Internet lanzan "beforeinstallprompt" cuando la app se puede
// instalar; lo capturamos en index.html (antes de que cargue React, porque puede
// llegar muy pronto) y aquí lo usamos para abrir el diálogo nativo "Instalar app".
// iPhone/iPad no tienen ese diálogo: solo se instala desde Compartir en Safari.
import { useEffect, useState } from 'react';

const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';

export const isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1);
// Navegadores internos de redes sociales: no permiten instalar.
export const isInAppBrowser = /FBAN|FBAV|Instagram|Line\/|WhatsApp|TikTok|Snapchat|; wv\)/i.test(ua);

export function isStandalone() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(display-mode: standalone)').matches
    || window.matchMedia?.('(display-mode: fullscreen)').matches
    || window.navigator.standalone === true;
}

export function useInstall() {
  const [promptEvent, setPromptEvent] = useState(() => (typeof window !== 'undefined' ? window.__saxInstallPrompt || null : null));
  const [installed, setInstalled] = useState(isStandalone);

  useEffect(() => {
    const ready = () => setPromptEvent(window.__saxInstallPrompt || null);
    const done = () => { setPromptEvent(null); setInstalled(true); };
    window.addEventListener('sax-installable', ready);
    window.addEventListener('sax-installed', done);
    ready();
    return () => { window.removeEventListener('sax-installable', ready); window.removeEventListener('sax-installed', done); };
  }, []);

  // Abre el diálogo nativo. Devuelve 'accepted', 'dismissed' o null si no hay diálogo.
  const promptInstall = async () => {
    const event = window.__saxInstallPrompt;
    if (!event) return null;
    window.__saxInstallPrompt = null; // cada evento solo se puede usar una vez
    setPromptEvent(null);
    event.prompt();
    const choice = await event.userChoice.catch(() => null);
    return choice?.outcome || null;
  };

  return { canPrompt: !!promptEvent, installed, promptInstall };
}
