import { useApp } from '../context.js';
import { sized } from '../lib/geo.js';
import { openSection } from '../lib/sections.js';
import welcomeArt from '../assets/cards/welcome.webp';
import exploreArt from '../assets/cards/explore.webp';
import cultureArt from '../assets/cards/culture.webp';
import kriolArt from '../assets/cards/kriol.webp';
import tipsArt from '../assets/cards/tips.webp';

// Tarjetas de la portada según el cartel "Living San Andrés": foto arriba,
// panel con borde curvo, título, frase corta y olas de color abajo.
// Las 5 tarjetas principales usan la foto y la frase del cartel; una tarjeta
// nueva creada desde el admin usa su propia imagen y su subtítulo.
const ART = {
  welcome: { img: welcomeArt, line: 'Descubre la magia del Caribe', look: 'cream' },
  explore: { img: exploreArt, line: 'Aventuras bajo el mar', look: 'sky' },
  culture: { img: cultureArt, line: 'Vive nuestras raíces', look: 'sun' },
  kriol: { img: kriolArt, line: 'Aprende nuestro dialecto', look: 'sky' },
  tips: { img: tipsArt, line: 'Tips para tu viaje', look: 'sand' },
};
const LOOK_BY_TONE = { yellow: 'sun', blue: 'sky', white: 'cream' };

// Foto de la tarjeta en la portada: la que subió el admin (Dashboard → Contenido →
// Tarjetas, guardada en app_settings como card_image_<id>), si no la del cartel,
// y si no la imagen de la sección.
export const cardImageKey = (id) => `card_image_${id}`;
export const cartelImage = (id) => ART[id]?.img || '';
export function cardImage(section, settings = {}) {
  const custom = settings[cardImageKey(section.id)];
  if (typeof custom === 'string' && custom) return custom;
  return cartelImage(section.id) || (section.image ? sized(section.image, 600) : '');
}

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
        const art = ART[s.id];
        const look = art?.look || LOOK_BY_TONE[s.tone] || 'sky';
        const line = art ? t(art.line) : tr(s, 'subtitle');
        const img = cardImage(s, catalog.settings);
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
