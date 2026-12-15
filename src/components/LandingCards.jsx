import { useApp } from '../context.js';
import { openSection } from '../lib/sections.js';
import { SECTION_ART, sectionCardImage } from '../lib/siteMedia.js';

// Tarjetas de la portada según el cartel "Living San Andrés": foto arriba,
// panel con borde curvo, título, frase corta y olas de color abajo.
// La foto se cambia en Panel Admin → Imágenes; la frase, en Textos.
const LOOK_BY_TONE = { yellow: 'sun', blue: 'sky', white: 'cream' };

function Waves() {
  return (
    <svg className="land-waves" viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true">
      <path className="w1" d="M0 52 C 60 20, 120 78, 190 48 S 280 18, 300 30 L300 90 L0 90 Z" />
      <path className="w2" d="M0 66 C 70 40, 140 92, 210 60 S 280 44, 300 50 L300 90 L0 90 Z" />
      <path className="w3" d="M0 80 C 80 62, 150 96, 230 74 S 285 66, 300 70 L300 90 L0 90 Z" />
    </svg>
  );
}

export function LandingCards({ items, sections }) {
  const { catalog, t, tr } = useApp();
  return (
    <div className="land-cards">
      {items.map((s) => {
        const art = SECTION_ART[s.id];
        const look = art?.look || LOOK_BY_TONE[s.tone] || 'sky';
        const line = art?.line ? t(art.line) : tr(s, 'subtitle');
        const img = sectionCardImage(s, catalog.settings);
        return (
          <button key={s.id} className={`land-card look-${look}`} onClick={() => openSection(s, sections)}>
            {img && <img className="land-card-img" src={img} alt="" loading="lazy" decoding="async" />}
            <span className="land-card-panel">
              <b>{tr(s, 'title')}</b>
              {line && <small>{line}</small>}
              <Waves />
            </span>
          </button>
        );
      })}
    </div>
  );
}
