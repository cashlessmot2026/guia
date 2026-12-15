import { go } from './router.js';

const byOrder = (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0);

export function childrenOf(sections, parentId) {
  return sections.filter((s) => s.active !== false && (s.parentId || null) === (parentId || null) && s.kind !== 'page').sort(byOrder);
}

// Tarjeta que solo tiene texto: sin enlace y sin sub-tarjetas propias.
export function isTextOnly(section, sections) {
  return !!section.body && !section.link && childrenOf(sections, section.id).length === 0;
}

// Abre un enlace del admin: interno (ej. "descanso?cat=bares", "seccion/kriol") o externo (https://…).
export function openLink(link) {
  if (!link) return;
  if (/^(https?:|mailto:|tel:)/i.test(link)) window.open(link, '_blank', 'noopener');
  else go(link.replace(/^#?\/?/, ''));
}

// Una tarjeta con contenido o sub-tarjetas abre su página; si solo tiene enlace, va directo al enlace.
export function openSection(section, sections) {
  const hasChildren = childrenOf(sections, section.id).length > 0;
  if (hasChildren || section.body || !section.link) go(`seccion/${section.id}`);
  else openLink(section.link);
}

export function activeBanners(banners) {
  return banners.filter((b) => b.active !== false).sort(byOrder);
}
