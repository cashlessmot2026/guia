// Imágenes de la página que el admin puede reemplazar desde el Panel Admin
// (Contenido → Imágenes, o Dashboard → Imágenes). Lo que sube el admin se
// guarda en app_settings con estas claves y siempre tiene prioridad; si no
// hay nada guardado se usa el arte de los carteles y, al final, la imagen
// propia de la sección en la base de datos.
import { sized } from './geo.js';
import welcomeCard from '../assets/cards/welcome.webp';
import exploreCard from '../assets/cards/explore.webp';
import cultureCard from '../assets/cards/culture.webp';
import kriolCard from '../assets/cards/kriol.webp';
import tipsCard from '../assets/cards/tips.webp';
import gastronomiaCard from '../assets/cards/gastronomia.webp';
import thingsCard from '../assets/cards/things-to-do.webp';
import planesCard from '../assets/cards/planes.webp';
import tradicionesCard from '../assets/cards/tradiciones.webp';
import bailesCard from '../assets/cards/bailes.webp';
import nightsCard from '../assets/cards/nights.webp';
import traductorCard from '../assets/cards/kriol-traductor.webp';
import frasesCard from '../assets/cards/kriol-frases.webp';
import diccionarioCard from '../assets/cards/kriol-diccionario.webp';
import cultureHero from '../assets/cards/culture-hero.webp';

// Arte de los carteles por id de sección.
// - landing: tarjetas de la portada (foto + panel curvo + frase).
// - pill: foto con etiqueta azul y raya amarilla (Explora la isla, Cultura local).
// - kriol: foto con banda azul ondulada, icono y título (Tak inna Kriol).
// `label` y `line` se pasan por t(), así que también se editan en Textos.
export const SECTION_ART = {
  welcome: { card: welcomeCard, line: 'Descubre la magia del Caribe', look: 'cream' },
  explore: { card: exploreCard, line: 'Aventuras bajo el mar', look: 'sky' },
  culture: { card: cultureCard, line: 'Vive nuestras raíces', look: 'sun', hero: cultureHero },
  kriol: { card: kriolCard, line: 'Aprende nuestra lengua', look: 'sky' },
  tips: { card: tipsCard, line: 'Tips para tu viaje', look: 'sand' },
  gastronomia: { card: gastronomiaCard, style: 'pill', ratio: 1.73 },
  'things-to-do': { card: thingsCard, style: 'pill', ratio: 1.73 },
  planes: { card: planesCard, style: 'pill', ratio: 1.73 },
  tradiciones: { card: tradicionesCard, style: 'pill', ratio: 1.55 },
  bailes: { card: bailesCard, style: 'pill', ratio: 1.55 },
  nights: { card: nightsCard, style: 'pill', ratio: 1.55 },
  'kriol-traductor': { card: traductorCard, style: 'kriol', icon: 'globe' },
  'kriol-frases': { card: frasesCard, style: 'kriol', icon: 'chat', label: 'Frases en Kriol Raizal' },
  'kriol-diccionario': { card: diccionarioCard, style: 'kriol', icon: 'book', label: 'Diccionario en Kriol Raizal' },
};

export const MEDIA_KEYS = {
  homeHero: 'hero_image',
  splash: 'splash_image',
  card: (id) => `card_image_${id}`,
  sectionHero: (id) => `section_hero_${id}`,
  restCategory: (id) => `rest_icon_cat_${id}`,
  restPoint: (id) => `rest_icon_point_${id}`,
};

// Valor guardado por el admin ('' = no hay, se usa la imagen por defecto).
export function savedImage(settings, key) {
  const value = settings?.[key];
  return typeof value === 'string' ? value : '';
}

export function sectionCardImage(section, settings) {
  return savedImage(settings, MEDIA_KEYS.card(section.id)) || defaultCardImage(section);
}
export function defaultCardImage(section) {
  return SECTION_ART[section.id]?.card || (section.image ? sized(section.image, 800) : '');
}

export function sectionHeroImage(section, settings) {
  return savedImage(settings, MEDIA_KEYS.sectionHero(section.id)) || defaultHeroImage(section);
}
export function defaultHeroImage(section) {
  return SECTION_ART[section.id]?.hero || (section.image ? sized(section.image, 1600) : '');
}

// Icono de un punto del mapa de descanso: imagen propia del punto, si no la de
// su categoría; vacío = se muestra el emoji.
export function restIcon(settings, pointId, categoryId) {
  return (pointId && savedImage(settings, MEDIA_KEYS.restPoint(pointId))) || (categoryId && savedImage(settings, MEDIA_KEYS.restCategory(categoryId))) || '';
}
