import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, BadgeCheck, BookOpen, Clock, Copy, Download, Languages, Maximize2, MessagesSquare, Mic, Phone, Search, Square, Star, Volume2, Wifi, WifiOff, X } from 'lucide-react';
import { useApp } from '../context.js';
import { useLocalState } from '../lib/store.js';
import { logKriolMiss } from '../lib/api.js';
import { KRIOL_CATEGORIES, KRIOL_ENTRIES } from '../data/kriol.js';
import { KRIOL, SOURCE_LANGS, buildIndex, canListen, countSavedAudios, listen, saveAudiosOffline, searchEntries, speak, stopSpeaking, translate } from '../lib/kriol.js';
import { EmptyState, PageHeader } from '../components/ui.jsx';

const TABS = [
  ['traducir', 'Traducir', Languages],
  ['frases', 'Frases', MessagesSquare],
  ['diccionario', 'Diccionario', BookOpen],
  ['offline', 'Sin conexión', WifiOff],
];
const byOrder = (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
const meaningOf = (entry, code) => entry.tr?.[code] || entry.tr?.en || entry.tr?.es || '';

export default function Kriol({ query }) {
  const { catalog, t, lang, notify } = useApp();
  const initialTab = query?.get('tab');
  const [tab, setTab] = useState(TABS.some(([id]) => id === initialTab) ? initialTab : 'traducir');
  const [src, setSrc] = useLocalState('sax-kriol-src', SOURCE_LANGS.some((l) => l.code === lang) ? lang : 'en');
  const [saved, setSaved] = useLocalState('sax-kriol-saved', []);
  const [big, setBig] = useState(null);

  // Hasta que el diccionario esté en Supabase se usa el que viene con la app (no una copia vieja guardada).
  const fromDb = catalog.kriolSource === 'supabase';
  const entries = useMemo(() => (fromDb ? catalog.kriolEntries : KRIOL_ENTRIES).filter((e) => e.active !== false), [fromDb, catalog.kriolEntries]);
  const categories = useMemo(() => (fromDb ? catalog.kriolCategories : KRIOL_CATEGORIES).filter((c) => c.active !== false).sort(byOrder), [fromDb, catalog.kriolCategories]);

  useEffect(() => () => stopSpeaking(), []);

  const play = async (text, code = KRIOL, audio = '') => {
    const how = await speak(text, code, audio);
    if (!how) notify(t('Este teléfono no tiene voz para leer en voz alta.'));
  };
  const toggleSave = (id) => setSaved((list) => (list.includes(id) ? list.filter((x) => x !== id) : [id, ...list]));
  const shared = { entries, categories, src, saved, toggleSave, play, setBig };

  return (
    <div className="screen kriol-screen">
      <PageHeader title={t('Traductor Kriol')} />
      <div className="kriol-hero">
        <span className="kriol-hero-emoji">🗣️</span>
        <div><b>Tak inna Kriol</b><small>{t('Traductor turístico · Kriol raizal')}</small></div>
        <label className="kriol-src" aria-label={t('Idioma')}>
          <select value={src} onChange={(event) => setSrc(event.target.value)}>
            {SOURCE_LANGS.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
          </select>
        </label>
      </div>

      <div className="seg kriol-tabs">
        {TABS.map(([id, label, Icon]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => { stopSpeaking(); setTab(id); }}><Icon size={17} /> {t(label)}</button>
        ))}
      </div>

      {tab === 'traducir' && <TranslatePane {...shared} />}
      {tab === 'frases' && <PhrasesPane {...shared} />}
      {tab === 'diccionario' && <DictionaryPane {...shared} />}
      {tab === 'offline' && <OfflinePane {...shared} />}

      {big && (
        <button className="kriol-big" onClick={() => setBig(null)}>
          <small>{t('Muéstrale esta pantalla a la persona')}</small>
          <strong>{big.text}</strong>
          {big.sub && <span>{big.sub}</span>}
          <em>{t('Toca para cerrar')}</em>
        </button>
      )}
    </div>
  );
}

// ---------- Traducir ----------
function TranslatePane({ entries, src, saved, toggleSave, play, setBig }) {
  const { t, online, notify } = useApp();
  const [toKriol, setToKriol] = useState(true);
  const [text, setText] = useState('');
  const [term, setTerm] = useState('');
  const [listening, setListening] = useState(false);
  const stopRef = useRef(null);

  const from = toKriol ? src : KRIOL;
  const to = toKriol ? KRIOL : src;
  const srcLang = SOURCE_LANGS.find((l) => l.code === src) || SOURCE_LANGS[0];
  const index = useMemo(() => buildIndex(entries, from), [entries, from]);
  const result = useMemo(() => translate(term, index, to), [term, index, to]);

  useEffect(() => { const id = setTimeout(() => setTerm(text), 250); return () => clearTimeout(id); }, [text]);
  useEffect(() => () => stopRef.current?.(), []);

  // Si no encontramos la frase (o faltan palabras), se anota de forma anónima para que el admin la agregue.
  const logged = useRef(new Set());
  useEffect(() => {
    const missing = result && (result.mode === 'none' || (result.mode === 'words' && result.pieces.some((p) => !p.out && !p.skip)));
    const key = `${from}:${term.trim().toLowerCase()}`;
    if (!missing || listening || !online || term.trim().length < 3 || logged.current.has(key)) return undefined;
    const id = setTimeout(() => { logged.current.add(key); logKriolMiss(term, from); }, 2500);
    return () => clearTimeout(id);
  }, [result, term, from, listening, online]);

  const mic = () => {
    if (listening) { stopRef.current?.(); return; }
    if (!canListen()) { notify(t('Tu navegador no permite dictar por voz. Prueba con Chrome o Safari.')); return; }
    if (!online) { notify(t('El dictado por voz necesita Internet.')); return; }
    stopSpeaking();
    setListening(true);
    stopRef.current = listen(from, {
      onText: (spoken) => setText(spoken),
      onEnd: (spoken) => { setListening(false); if (spoken) setTerm(spoken); },
      onError: (error) => {
        setListening(false);
        if (error === 'not-allowed' || error === 'service-not-allowed') notify(t('Permite el uso del micrófono para hablar.'));
        else if (error === 'network') notify(t('El dictado por voz necesita Internet.'));
        else if (error === 'unsupported') notify(t('Tu navegador no permite dictar por voz. Prueba con Chrome o Safari.'));
        else if (error !== 'aborted') notify(t('No te escuché bien. Intenta de nuevo.'));
      },
    });
  };
  const copy = async (value) => {
    try { await navigator.clipboard.writeText(value); notify(t('Copiado')); } catch { /* sin permiso de portapapeles */ }
  };

  const entry = result?.entry;
  // La grabación solo corresponde si el resultado es exactamente la frase grabada (sin hueco rellenado).
  const audio = toKriol && entry?.audio && result.text === entry.kriol ? entry.audio : '';
  const popular = useMemo(() => ['k-helo', 'k-tengk-yu', 'k-hou-moch', 'k-mi-no-andastan', 'k-wa-paat-di-biich-de', 'k-di-bil-pliiz']
    .map((id) => entries.find((e) => e.id === id)).filter(Boolean), [entries]);

  return (
    <div className="pad kriol-pane">
      <div className="kriol-dir">
        <span>{toKriol ? `${srcLang.flag} ${srcLang.label}` : '🌴 Kriol'}</span>
        <button className="icon-btn soft" onClick={() => { setToKriol(!toKriol); setText(result?.text && result.mode !== 'none' ? result.text.split(' / ')[0] : ''); }} aria-label={t('Cambiar dirección')}><ArrowLeftRight size={18} /></button>
        <span>{toKriol ? '🌴 Kriol' : `${srcLang.flag} ${srcLang.label}`}</span>
      </div>

      <div className={`kriol-input ${listening ? 'is-listening' : ''}`}>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={listening ? t('Escuchando…') : toKriol ? t('Escribe o di algo en {lang}', { lang: srcLang.label }) : t('Escribe en kriol')}
          rows={3}
          maxLength={300}
          lang={toKriol ? src : 'en'}
        />
        <div className="kriol-input-actions">
          {text && <button className="icon-btn tiny" onClick={() => { setText(''); setTerm(''); }} aria-label={t('Borrar')}><X size={16} /></button>}
          <button className={`kriol-mic ${listening ? 'is-on' : ''}`} onClick={mic} aria-label={listening ? t('Escuchando…') : t('Hablar')}>
            {listening ? <Square size={20} fill="currentColor" /> : <Mic size={22} />}
            <span>{listening ? t('Escuchando…') : t('Hablar')}</span>
          </button>
        </div>
      </div>

      {result && result.mode !== 'none' && (
        <div className="kriol-result card-pop">
          <div className="kriol-result-head">
            <span className={`kriol-chip mode-${result.mode}`}>{t(result.mode === 'exact' ? 'Frase exacta' : result.mode === 'similar' ? 'Frase parecida' : 'Palabra por palabra')}</span>
            {entry && toKriol && <Status entry={entry} />}
          </div>
          {result.mode === 'similar' && <p className="kriol-understood">{t('Entendimos: "{text}"', { text: result.matched })}</p>}
          {result.mode === 'words'
            ? <p className="kriol-output">{result.pieces.filter((p) => !p.skip).map((p, i) => <span key={i} className={p.out ? '' : 'is-unknown'}>{p.out || p.src} </span>)}</p>
            : <p className="kriol-output">{result.text}</p>}
          {entry?.pron && toKriol && <small className="kriol-pron">{t('Se pronuncia')}: {entry.pron}</small>}
          {entry?.notes && <small className="kriol-note">{entry.notes}</small>}
          {result.mode === 'words' && <p className="hint">{t('Traducción palabra por palabra: puede no sonar natural. Las palabras en gris aún no están en el diccionario.')}</p>}
          <div className="kriol-actions">
            <button className="btn btn-primary btn-sm" onClick={() => play(result.text, to, audio)}><Volume2 size={17} /> {t('Escuchar')}</button>
            {entry && result.mode !== 'words' && (
              <button className="btn btn-light btn-sm" onClick={() => toggleSave(entry.id)}><Star size={17} fill={saved.includes(entry.id) ? 'currentColor' : 'none'} /> {t(saved.includes(entry.id) ? 'Guardada' : 'Guardar')}</button>
            )}
            <button className="btn btn-light btn-sm" onClick={() => copy(result.text)}><Copy size={16} /> {t('Copiar')}</button>
            <button className="btn btn-light btn-sm" onClick={() => setBig({ text: result.text, sub: term })}><Maximize2 size={16} /> {t('Mostrar en grande')}</button>
          </div>
          {toKriol && <small className="kriol-voice">{audio ? `🎙️ ${t('Voz de hablante raizal')}` : `🔈 ${t('Voz sintética aproximada')}`}</small>}
        </div>
      )}

      {result?.mode === 'none' && <p className="kriol-empty">{t('Aún no tenemos esa frase. Prueba con palabras más simples o mira las frases turísticas.')} <small>{t('La anotamos de forma anónima para agregarla al diccionario.')}</small></p>}

      {result?.suggestions?.length > 0 && (
        <>
          <h3 className="block-title">{t(result.mode === 'none' ? 'Quizás te sirva' : 'También puedes decir')}</h3>
          <EntryList entries={result.suggestions} src={src} saved={saved} toggleSave={toggleSave} play={play} setBig={setBig} />
        </>
      )}

      {!result && (
        <>
          <p className="kriol-respect">🤝 {t('Habla con respeto: el kriol es la lengua del pueblo raizal. Los isleños aprecian mucho que lo intentes.')}</p>
          <EntryList entries={popular} src={src} saved={saved} toggleSave={toggleSave} play={play} setBig={setBig} />
        </>
      )}
    </div>
  );
}

function Status({ entry }) {
  const { t } = useApp();
  return entry.verified
    ? <span className="kriol-status ok"><BadgeCheck size={14} /> {t('Revisada por un hablante raizal')}</span>
    : <span className="kriol-status pending"><Clock size={14} /> {t('Pendiente de revisión por un hablante raizal')}</span>;
}

// ---------- Tarjetas de frases ----------
function EntryList({ entries, src, saved, toggleSave, play, setBig }) {
  return (
    <div className="kriol-list">
      {entries.map((entry) => <EntryCard key={entry.id} entry={entry} src={src} saved={saved.includes(entry.id)} toggleSave={toggleSave} play={play} setBig={setBig} />)}
    </div>
  );
}

function EntryCard({ entry, src, saved, toggleSave, play, setBig }) {
  const { t } = useApp();
  const meaning = meaningOf(entry, src);
  return (
    <article className="kriol-card">
      <div className="kriol-card-copy">
        <b>{entry.kriol}</b>
        <span>{meaning}</span>
        {entry.pron && <small>{t('Se pronuncia')}: {entry.pron}</small>}
        {entry.notes && <small className="kriol-note">{entry.notes}</small>}
        <div className="kriol-card-tags">
          {entry.audio && <em className="tag-audio">🎙️ {t('Voz de hablante raizal')}</em>}
          {entry.verified && <em className="tag-ok"><BadgeCheck size={12} /> {t('Revisada por un hablante raizal')}</em>}
        </div>
      </div>
      <div className="kriol-card-actions">
        <button className={`icon-btn soft ${entry.audio ? 'is-native' : ''}`} onClick={() => play(entry.kriol, KRIOL, entry.audio)} aria-label={t('Escuchar')}><Volume2 size={19} /></button>
        <button className={`icon-btn soft ${saved ? 'is-saved' : ''}`} onClick={() => toggleSave(entry.id)} aria-label={t(saved ? 'Guardada' : 'Guardar')}><Star size={18} fill={saved ? 'currentColor' : 'none'} /></button>
        <button className="icon-btn soft" onClick={() => setBig({ text: entry.kriol, sub: meaning })} aria-label={t('Mostrar en grande')}><Maximize2 size={17} /></button>
      </div>
    </article>
  );
}

// ---------- Frases turísticas ----------
function PhrasesPane({ entries, categories, ...rest }) {
  const { t, tr } = useApp();
  const cats = categories.filter((c) => entries.some((e) => e.categoryId === c.id && e.kind === 'phrase'));
  const [cat, setCat] = useState(cats[0]?.id || '');
  const list = entries.filter((e) => e.categoryId === cat && e.kind === 'phrase').sort(byOrder);
  return (
    <>
      <div className="pills">
        {cats.map((c) => <button key={c.id} className={cat === c.id ? 'selected' : ''} onClick={() => setCat(c.id)}>{c.emoji} {tr(c, 'name')}</button>)}
      </div>
      <div className="pad kriol-pane">
        {cat === 'emergencias' && (
          <a className="kriol-sos" href="tel:123"><Phone size={20} /> <b>{t('Emergencias: línea 123')}</b><span>{t('Llamar al 123')}</span></a>
        )}
        <EntryList entries={list} {...rest} />
        {!list.length && <EmptyState emoji="💬" title={t('Sin resultados')} text="" />}
      </div>
    </>
  );
}

// ---------- Diccionario ----------
function DictionaryPane({ entries, categories, ...rest }) {
  const { t } = useApp();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('all');
  const list = useMemo(() => searchEntries(entries.filter((e) => kind === 'all' || e.kind === kind), q)
    .sort((a, b) => (q ? 0 : a.kriol.localeCompare(b.kriol, 'en', { sensitivity: 'base' }))), [entries, kind, q]);
  return (
    <div className="pad kriol-pane">
      <label className="search-pill on-light">
        <Search size={20} />
        <input value={q} onChange={(event) => setQ(event.target.value)} placeholder={t('Buscar palabra o expresión')} aria-label={t('Buscar')} />
        {q && <button type="button" className="icon-btn tiny" onClick={() => setQ('')} aria-label={t('Cerrar')}><X size={16} /></button>}
      </label>
      <div className="pills flush">
        {[['all', 'Todas'], ['word', 'Palabra'], ['phrase', 'Expresión']].map(([id, label]) => (
          <button key={id} className={kind === id ? 'selected' : ''} onClick={() => setKind(id)}>{t(label)}</button>
        ))}
      </div>
      <h3 className="block-title">{t('{n} entradas', { n: list.length })}</h3>
      <EntryList entries={list} {...rest} />
      {!list.length && <EmptyState emoji="🔎" title={t('Sin resultados')} text={t('Prueba con otra palabra o categoría.')} />}
    </div>
  );
}

// ---------- Sin conexión ----------
function OfflinePane({ entries, saved, ...rest }) {
  const { t, online, notify } = useApp();
  const urls = useMemo(() => [...new Set(entries.map((e) => e.audio).filter(Boolean))], [entries]);
  const [stored, setStored] = useState(0);
  const [progress, setProgress] = useState(null);
  useEffect(() => { countSavedAudios(urls).then(setStored).catch(() => {}); }, [urls]);
  const savedEntries = saved.map((id) => entries.find((e) => e.id === id)).filter(Boolean);

  const download = async () => {
    setProgress(0);
    try {
      await saveAudiosOffline(urls, (n) => setProgress(n));
      setStored(await countSavedAudios(urls));
      notify(t('Audios listos para usar sin Internet'));
    } catch (error) { notify(error.message); }
    setProgress(null);
  };

  return (
    <div className="pad kriol-pane">
      <div className={`kriol-net ${online ? 'on' : 'off'}`}>
        {online ? <Wifi size={18} /> : <WifiOff size={18} />} <b>{t(online ? 'Estás conectado' : 'Estás sin conexión')}</b>
      </div>
      <p className="kriol-respect">✅ {t('El diccionario y las frases ya están guardados en este teléfono y funcionan sin Internet.')}</p>
      <div className="kriol-offline-card">
        <b>🎙️ {t('Audios de hablantes raizales')}</b>
        {urls.length
          ? <span>{t('{n} de {total} guardados', { n: stored, total: urls.length })}</span>
          : <span>{t('Aún no hay audios grabados.')}</span>}
        {urls.length > 0 && stored < urls.length && (
          <button className="btn btn-primary btn-sm" disabled={progress != null || !online} onClick={download}>
            <Download size={16} /> {progress != null ? t('Descargando… {n} de {total}', { n: progress, total: urls.length }) : t('Descargar audios')}
          </button>
        )}
        <small className="hint">{t('Sin Internet, la voz sintética funciona si tu teléfono tiene una voz en inglés instalada.')}</small>
      </div>

      <h3 className="block-title">⭐ {t('Mis frases guardadas')}</h3>
      {savedEntries.length
        ? <EntryList entries={savedEntries} saved={saved} {...rest} />
        : <p className="kriol-empty">{t('Toca ☆ en cualquier frase para tenerla a mano.')}</p>}
    </div>
  );
}
