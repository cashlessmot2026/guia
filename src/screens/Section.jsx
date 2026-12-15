import { ArrowRight, BookOpen, Globe, MessagesSquare } from 'lucide-react';
import { useApp } from '../context.js';
import { go } from '../lib/router.js';
import { childrenOf, isTextOnly, openLink, openSection } from '../lib/sections.js';
import { SECTION_ART, sectionCardImage, sectionHeroImage } from '../lib/siteMedia.js';
import { EmptyState, PageHeader } from '../components/ui.jsx';

// Texto del admin: párrafos separados por una línea en blanco; los saltos simples se respetan.
export function RichText({ text }) {
  if (!text) return null;
  return <div className="rich-text">{String(text).split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}</div>;
}

const KRIOL_ICONS = { globe: Globe, chat: MessagesSquare, book: BookOpen };

// Tarjeta con foto y etiqueta azul (Explora la isla, Cultura local).
function PhotoPillCard({ section, sections, img, label, ratio }) {
  return (
    <button className="photo-card" style={ratio ? { '--ratio': ratio } : undefined} onClick={() => openSection(section, sections)}>
      {img && <img src={img} alt="" loading="lazy" decoding="async" />}
      <span className="photo-card-pill"><b>{label}</b></span>
    </button>
  );
}

// Tarjeta del traductor Kriol: foto arriba y banda azul ondulada con icono.
function KriolCard({ section, sections, img, label, icon }) {
  const Icon = KRIOL_ICONS[icon] || Globe;
  return (
    <button className="kriol-tile" onClick={() => openSection(section, sections)}>
      {img && <img src={img} alt="" loading="lazy" decoding="async" />}
      <span className="kriol-tile-band">
        <svg className="kriol-tile-top" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22 C 70 0, 150 30, 220 10 S 290 4, 300 8 L300 40 L0 40 Z" /></svg>
        <span className="kriol-tile-row"><Icon className="kriol-tile-icon" strokeWidth={1.8} /><i /><b>{label}</b></span>
        <svg className="kriol-tile-waves" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">
          <path className="y" d="M0 30 C 80 26, 170 6, 300 0 L300 40 L0 40 Z" />
          <path className="b" d="M0 30 C 90 22, 190 34, 300 18 L300 40 L0 40 Z" />
        </svg>
      </span>
    </button>
  );
}

export function SectionTiles({ items, sections }) {
  const { catalog, t, tr } = useApp();
  const withImages = items.map((s) => ({ s, art: SECTION_ART[s.id], img: sectionCardImage(s, catalog.settings) }));
  // Sin fotos: tarjetas de solo texto, como antes.
  if (!withImages.some((x) => x.img)) {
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
  const kriol = withImages.every((x) => x.art?.style === 'kriol');
  return (
    <div className={kriol ? 'kriol-tiles' : 'photo-cards'}>
      {withImages.map(({ s, art, img }) => {
        const label = art?.label ? t(art.label) : tr(s, 'title');
        return kriol
          ? <KriolCard key={s.id} section={s} sections={sections} img={img} label={label} icon={art.icon} />
          : <PhotoPillCard key={s.id} section={s} sections={sections} img={img} label={label} ratio={art?.ratio} />;
      })}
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
  const hero = sectionHeroImage(section, catalog.settings);
  const inlineImg = inline ? sectionCardImage(inline, catalog.settings) : '';

  return (
    <div className="screen section-page">
      <div className={`section-hero tone-${section.tone || 'blue'}`} style={hero ? { backgroundImage: `linear-gradient(90deg, rgba(8,40,120,.72) 0%, rgba(8,52,150,.35) 55%, rgba(0,0,0,0) 100%), linear-gradient(180deg, rgba(0,0,0,.12), rgba(8,52,150,.45)), url(${hero})` } : undefined}>
        <PageHeader title="" transparent />
        <div className="section-hero-copy">
          <h1>{tr(section, 'title')}</h1>
          {section.subtitle && <p>{tr(section, 'subtitle')}</p>}
        </div>
      </div>

      {body && <div className="section-body"><RichText text={body} /></div>}

      {inline && (
        <article className="section-article">
          {inlineImg && <img className="section-article-img" src={inlineImg} alt="" loading="lazy" decoding="async" />}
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
