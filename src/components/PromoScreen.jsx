import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useApp } from '../context.js';
import { openLink } from '../lib/sections.js';

const isVideo = (url) => /\.(mp4|webm|mov)(\?|$)/i.test(String(url || ''));

// Banner promocional de pantalla completa. Se ve al abrir la app durante los
// segundos que eligió el admin y luego deja ver la portada.
export default function PromoScreen({ promo, onDone, onClick, preview = false }) {
  const { t } = useApp();
  const total = Math.max(2, Number(promo.seconds) || 5);
  const [left, setLeft] = useState(total);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => {
      const remaining = Math.max(0, total - Math.floor((Date.now() - started) / 1000));
      setLeft(remaining);
      if (remaining <= 0) { clearInterval(timer); doneRef.current('time'); }
    }, 250);
    return () => clearInterval(timer);
  }, [total]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  const canSkip = promo.allowSkip !== false || preview;
  const open = () => {
    onClick?.();
    onDone('click');
    if (!preview) openLink(promo.link);
  };
  const wide = promo.imageWide || promo.image;

  return (
    <div className="promo-screen" role="dialog" aria-modal="true" aria-label={promo.title}>
      <div className="promo-screen-progress"><i style={{ animationDuration: `${total}s` }} /></div>
      {isVideo(promo.image) ? (
        <video className="promo-screen-media" src={promo.image} autoPlay muted playsInline loop />
      ) : (
        <picture>
          <source media="(min-width: 900px) and (orientation: landscape)" srcSet={wide} />
          <img className="promo-screen-media" src={promo.image} alt={promo.title} />
        </picture>
      )}
      {promo.link && !promo.ctaLabel && <button className="promo-screen-hit" onClick={open} aria-label={promo.title} />}
      <div className="promo-screen-top">
        {canSkip
          ? <button className="promo-screen-skip" onClick={() => onDone('skip')}>{t('Saltar')} · {left}s <X size={16} /></button>
          : <span className="promo-screen-skip is-count">{left}s</span>}
      </div>
      {promo.link && promo.ctaLabel && (
        <div className="promo-screen-cta"><button className="btn btn-yellow big" onClick={open}>{promo.ctaLabel} <ArrowRight size={20} /></button></div>
      )}
    </div>
  );
}
