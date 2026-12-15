import { ArrowRight } from 'lucide-react';
import { useApp } from '../context.js';
import { go } from '../lib/router.js';
import { sized } from '../lib/geo.js';
import { childrenOf, isTextOnly, openLink, openSection } from '../lib/sections.js';
import { EmptyState, PageHeader } from '../components/ui.jsx';

// Texto del admin: párrafos separados por una línea en blanco; los saltos simples se respetan.
export function RichText({ text }) {
  if (!text) return null;
  return <div className="rich-text">{String(text).split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}</div>;
}

export function SectionTiles({ items, sections }) {
  const { tr } = useApp();
  return (
    <div className="cat-grid">
      {items.map((s) => (
        <button key={s.id} className={`cat-tile tone-${s.tone || 'blue'}`} onClick={() => openSection(s, sections)}>
          <b>{tr(s, 'title')}</b>
        </button>
      ))}
    </div>
  );
}

export default function SectionPage({ id }) {
  const { catalog, t, tr } = useApp();
  const sections = catalog.sections || [];
  const section = sections.find((s) => s.id === id && s.active !== false);
  if (!section) return <div className="screen"><PageHeader title="" /><EmptyState emoji="🏝️" title={t('Sin resultados')} text={t('Puede que ya no esté disponible.')} action={t('Inicio')} onAction={() => go('')} /></div>;
  const kids = childrenOf(sections, section.id);
  // Si la única sub-tarjeta es solo texto (p. ej. "Historia corta" dentro de
  // "Bienvenido a San Andrés"), se lee directamente aquí, sin botón intermedio.
  const inline = kids.length === 1 && isTextOnly(kids[0], sections) ? kids[0] : null;
  const tiles = inline ? [] : kids;
  const body = tr(section, 'body');

  return (
    <div className="screen section-page">
      <div className={`section-hero tone-${section.tone || 'blue'}`} style={section.image ? { backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.15), rgba(8,52,150,.78)), url(${sized(section.image, 1600)})` } : undefined}>
        <PageHeader title="" transparent />
        <div className="section-hero-copy">
          <h1>{tr(section, 'title')}</h1>
          {section.subtitle && <p>{tr(section, 'subtitle')}</p>}
        </div>
      </div>

      {body && <div className="section-body"><RichText text={body} /></div>}

      {inline && (
        <article className="section-article">
          {inline.image && <img className="section-article-img" src={sized(inline.image, 1200)} alt="" loading="lazy" decoding="async" />}
          <div className="section-article-copy">
            <h2>{tr(inline, 'title')}</h2>
            {inline.subtitle && <p className="section-article-sub">{tr(inline, 'subtitle')}</p>}
            <RichText text={tr(inline, 'body')} />
          </div>
        </article>
      )}

      {tiles.length > 0 && <SectionTiles items={tiles} sections={sections} />}

      {section.link && (
        <div className="pad section-cta"><button className="btn btn-primary full big" onClick={() => openLink(section.link)}>{t('Abrir')} <ArrowRight size={20} /></button></div>
      )}
      {!body && !kids.length && !section.link && <p className="muted center pad">{t('Contenido en preparación.')}</p>}
    </div>
  );
}
