import { useEffect, useMemo, useRef, useState } from 'react';
import { BadgeCheck, BookOpen, Clock, ExternalLink, EyeOff, ListPlus, Mic, Pencil, Plus, Search, SearchX, Square, Trash2, Upload, Volume2 } from 'lucide-react';
import { useApp } from '../context.js';
import { KRIOL_CATEGORIES, KRIOL_ENTRIES } from '../data/kriol.js';
import { SOURCE_LANGS, searchEntries, speak } from '../lib/kriol.js';
import { deleteKriolMisses, deleteRow, fetchKriolMisses, saveKriolEntries, saveKriolEntry, uploadImage } from '../lib/api.js';
import { Sheet } from '../components/ui.jsx';

const byOrder = (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
const EMPTY = { kriol: '', pron: '', kind: 'phrase', categoryId: 'saludos', tr: {}, notes: '', audio: '', verified: false, active: true, sortOrder: 0 };

function useSaver() {
  const { reload, notify } = useApp();
  const [busy, setBusy] = useState(false);
  const run = async (fn, okMessage, onDone) => {
    setBusy(true);
    try { const value = await fn(); await reload(); notify(typeof okMessage === 'function' ? okMessage(value) : okMessage); onDone?.(); }
    catch (error) { notify(`No se pudo guardar: ${error.message}`); }
    setBusy(false);
  };
  return [busy, run];
}

export default function KriolAdmin() {
  const { catalog } = useApp();
  const local = catalog.kriolSource !== 'supabase';
  const entries = local ? KRIOL_ENTRIES : catalog.kriolEntries;
  const categories = [...(local ? KRIOL_CATEGORIES : catalog.kriolCategories)].sort(byOrder);
  const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [bulk, setBulk] = useState(false);

  const list = useMemo(() => searchEntries(entries, q)
    .filter((e) => (!cat || e.categoryId === cat)
      && (filter === 'all' || (filter === 'pending' && !e.verified) || (filter === 'audio' && !e.audio) || (filter === 'hidden' && !e.active)))
    .sort((a, b) => (q ? 0 : (catById[a.categoryId]?.sortOrder ?? 99) - (catById[b.categoryId]?.sortOrder ?? 99) || byOrder(a, b))), [entries, q, cat, filter]);
  const verified = entries.filter((e) => e.verified).length;
  const withAudio = entries.filter((e) => e.audio).length;

  return (
    <div className="adm-body">
      {local && (
        <div className="adm-card form-error">
          El diccionario kriol aún no está en Supabase: estás viendo el contenido de ejemplo y no se podrá guardar.
          Ejecuta <code>supabase/livingsai.sql</code> en el SQL Editor de Supabase y luego toca “Actualizar datos”.
        </div>
      )}
      <div className="adm-card kriol-adm-stats">
        <div><b>{entries.length}</b><small>Entradas</small></div>
        <div><b>{verified}</b><small>Revisadas</small></div>
        <div><b>{withAudio}</b><small>Con audio</small></div>
      </div>
      <p className="hint">
        Las traducciones salen de este diccionario. Pide a un hablante raizal que revise cada entrada, marque “Revisada” y grabe su voz:
        así el turista escucha la pronunciación real y no la voz sintética.
      </p>

      {!local && <Misses onAdd={(prefill) => setEditing({ ...EMPTY, ...prefill })} />}
      <References />

      <label className="search-pill on-light"><Search size={20} /><input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Buscar en kriol o en cualquier idioma" /></label>
      <div className="field-row">
        <label className="field"><span>Categoría</span>
          <select value={cat} onChange={(event) => setCat(event.target.value)}>
            <option value="">Todas</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
          </select>
        </label>
        <label className="field"><span>Mostrar</span>
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">Todo</option>
            <option value="pending">Pendientes de revisión</option>
            <option value="audio">Sin audio</option>
            <option value="hidden">Ocultas</option>
          </select>
        </label>
      </div>
      <div className="kriol-adm-buttons">
        <button className="btn btn-primary" onClick={() => setEditing({ ...EMPTY, categoryId: cat || 'saludos' })}><Plus size={20} /> Agregar palabra o frase</button>
        <button className="btn btn-light" onClick={() => setBulk(true)}><ListPlus size={20} /> Agregar varias</button>
      </div>

      <div className="adm-card list-card">
        {list.map((e) => (
          <button key={e.id} className={`adm-row adm-row-main ${e.active ? '' : 'is-off'}`} onClick={() => setEditing(e)}>
            <span className="adm-emoji">{catById[e.categoryId]?.emoji || '💬'}</span>
            <div>
              <b>{e.kriol}</b>
              <small className="muted">{e.tr?.es || e.tr?.en}</small>
              <span className="kriol-adm-tags">
                {e.verified ? <em className="ok"><BadgeCheck size={12} /> Revisada</em> : <em className="pending"><Clock size={12} /> Pendiente</em>}
                {e.audio && <em className="ok">🎙️ Audio</em>}
                {!e.active && <em><EyeOff size={12} /> Oculta</em>}
              </span>
            </div>
            <Pencil size={18} className="muted-icon" />
          </button>
        ))}
        {!list.length && <p className="muted center">Sin resultados</p>}
      </div>

      <EntryForm entry={editing} categories={categories} onClose={() => setEditing(null)} />
      <BulkForm open={bulk} categories={categories} onClose={() => setBulk(false)} />
    </div>
  );
}

// Lo que los turistas buscaron y el traductor no encontró (la "memoria" de la app).
function Misses({ onAdd }) {
  const { notify } = useApp();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const load = () => fetchKriolMisses().then(setRows).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);
  const groups = useMemo(() => {
    const map = new Map();
    (rows || []).forEach((r) => {
      const g = map.get(r.query) || { query: r.query, lang: r.lang, count: 0, last: r.created_at };
      g.count += 1;
      map.set(r.query, g);
    });
    return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 25);
  }, [rows]);
  const flag = (code) => (code === 'kriol' ? '🌴' : SOURCE_LANGS.find((l) => l.code === code)?.flag || '🌐');
  const discard = async (query) => {
    try { await deleteKriolMisses(query); setRows((list) => list.filter((r) => r.query !== query)); } catch (e) { notify(`No se pudo descartar: ${e.message}`); }
  };
  return (
    <div className="adm-card kriol-misses">
      <b><SearchX size={18} /> Lo que buscan los turistas y aún no está</b>
      {error && <p className="form-error">No se pudo cargar: {error}. ¿Ejecutaste el SQL actualizado?</p>}
      {!error && rows && !groups.length && <p className="hint">Todavía no hay búsquedas sin respuesta.</p>}
      {groups.map((g) => (
        <div key={g.query} className="kriol-miss">
          <span>{flag(g.lang)}</span>
          <div><b>{g.query}</b><small className="muted">{g.count} {g.count === 1 ? 'vez' : 'veces'}</small></div>
          <button type="button" className="btn btn-light btn-sm" onClick={() => onAdd(g.lang === 'kriol' ? { kriol: g.query } : { tr: { [g.lang]: g.query } })}><Plus size={15} /> Agregar</button>
          <button type="button" className="icon-btn soft" onClick={() => discard(g.query)} aria-label="Descartar"><Trash2 size={15} /></button>
        </div>
      ))}
    </div>
  );
}

// Fuentes para que el revisor raizal consulte (no se copian a la app).
const REFERENCES = [
  ['APiCS Online · San Andres Creole English (A. Bartens)', 'https://apics-online.info/surveys/10', 'Estudio académico: gramática, pronombres, preguntas y la ortografía del Comité de Ortografía (1999/2001).'],
  ['Cátedra raizal · El idioma raizal', 'https://catedra-raizal.org/pages/idiomas-nativos/raizal/', 'Propuesta de alfabeto y ejemplos de oraciones en kriol raizal.'],
  ['“Fah fi wi kriol tu english dikshoneri” (Julie Espinoza Jay, 2025)', 'https://www.radionacional.co/noticias-colombia/san-andres-presenta-su-primer-diccionario-en-kriol', 'Primer diccionario kriol raizal–inglés, a la venta en la isla. Pide permiso a la autora antes de copiar entradas.'],
  ['Wikipedia · San Andrés–Providencia Creole', 'https://en.wikipedia.org/wiki/San_Andr%C3%A9s%E2%80%93Providencia_Creole', 'Resumen general de la lengua.'],
];

function References() {
  return (
    <details className="adm-card kriol-refs">
      <summary><BookOpen size={18} /> Fuentes para consultar al revisar</summary>
      {REFERENCES.map(([title, url, text]) => (
        <a key={url} href={url} target="_blank" rel="noopener noreferrer"><b>{title} <ExternalLink size={13} /></b><small>{text}</small></a>
      ))}
      <p className="hint">
        El diccionario de kriol de <b>Belice</b> (Belize Kriol Project, 2007) sirve solo para comparar: es otra lengua, con otra escritura
        (por ejemplo “waata” en Belice y “wata” en San Andrés), y tiene derechos de autor. No copies sus entradas a la app.
      </p>
    </details>
  );
}

// ---------- Banco de palabras (pestaña "Diccionario" del Dashboard) ----------
const QUICK = { src: 'es', meaning: '', kriol: '', kind: 'word', categoryId: 'vocabulario', audio: '', verified: false };
const norm = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export function KriolQuickBank({ onOpenFull }) {
  const { catalog } = useApp();
  const local = catalog.kriolSource !== 'supabase';
  const entries = local ? KRIOL_ENTRIES : catalog.kriolEntries;
  const categories = [...(local ? KRIOL_CATEGORIES : catalog.kriolCategories)].sort(byOrder);
  const [form, setForm] = useState(QUICK);
  const [editing, setEditing] = useState(null);
  const [busy, run] = useSaver();
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });

  const duplicate = form.kriol.trim() && entries.find((e) => norm(e.kriol) === norm(form.kriol));
  const recent = useMemo(() => [...entries].filter((e) => e.updatedAt).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 8), [entries]);
  const stats = [[entries.length, 'Entradas'], [entries.filter((e) => e.verified).length, 'Revisadas'], [entries.filter((e) => e.audio).length, 'Con audio']];
  const srcLang = SOURCE_LANGS.find((l) => l.code === form.src);

  const submit = (event) => {
    event.preventDefault();
    const entry = { ...EMPTY, kriol: form.kriol, kind: form.kind, categoryId: form.categoryId, audio: form.audio, verified: form.verified, tr: { [form.src]: form.meaning } };
    run(() => saveKriolEntry(entry), 'Guardada en el diccionario kriol', () => setForm((f) => ({ ...QUICK, src: f.src, kind: f.kind, categoryId: f.categoryId })));
  };

  return (
    <div className="adm-body">
      {local && (
        <div className="adm-card form-error">
          El diccionario aún no está en Supabase, así que no se puede guardar. Ejecuta <code>supabase/livingsai.sql</code> en el SQL Editor de Supabase y toca “Actualizar datos”.
        </div>
      )}
      <div className="adm-card kriol-adm-stats">
        {stats.map(([n, label]) => <div key={label}><b>{n}</b><small>{label}</small></div>)}
      </div>

      <form className="adm-card form kriol-quick" onSubmit={submit}>
        <b className="kriol-quick-title">🗣️ Agregar al banco de palabras kriol</b>
        <div className="field-row">
          <label className="field"><span>Idioma</span>
            <select value={form.src} onChange={set('src')}>{SOURCE_LANGS.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}</select>
          </label>
          <label className="field"><span>Tipo</span>
            <select value={form.kind} onChange={set('kind')}><option value="word">Palabra</option><option value="phrase">Frase</option></select>
          </label>
        </div>
        <label className="field"><span>Palabra o frase en {srcLang?.label.toLowerCase()} *</span><input required value={form.meaning} onChange={set('meaning')} maxLength={240} placeholder="Ej. playa" /></label>
        <label className="field"><span>Traducción en kriol *</span><input required value={form.kriol} onChange={set('kriol')} maxLength={200} placeholder="Ej. biich" /></label>
        {duplicate && (
          <p className="hint kriol-dup">⚠️ “{duplicate.kriol}” ya está en el diccionario ({duplicate.tr?.es || duplicate.tr?.en}). <button type="button" className="link-btn" onClick={() => setEditing(duplicate)}>Editar esa entrada</button></p>
        )}
        <label className="field"><span>Categoría</span>
          <select value={form.categoryId} onChange={set('categoryId')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}</select>
        </label>
        <div className="field"><span>Audio de la pronunciación</span><AudioField value={form.audio} onChange={(audio) => setForm((f) => ({ ...f, audio }))} text={form.kriol} /></div>
        <label className="check"><input type="checkbox" checked={form.verified} onChange={set('verified')} /> Revisada por un hablante raizal</label>
        <button className="btn btn-primary full" disabled={busy || local}>{busy ? 'Guardando…' : 'Guardar en el diccionario'}</button>
        <p className="hint">Las otras traducciones (inglés, francés…), la pronunciación escrita y las notas se completan en el diccionario completo.</p>
      </form>

      {recent.length > 0 && <>
        <h3 className="block-title">Últimas agregadas o editadas</h3>
        <div className="adm-card list-card">
          {recent.map((e) => (
            <button key={e.id} className="adm-row adm-row-main" onClick={() => setEditing(e)}>
              <span className="adm-emoji">{e.audio ? '🎙️' : '💬'}</span>
              <div><b>{e.kriol}</b><small className="muted">{Object.values(e.tr || {})[0]}</small></div>
              <Pencil size={18} className="muted-icon" />
            </button>
          ))}
        </div>
      </>}
      <button className="btn btn-light full" onClick={onOpenFull}><BookOpen size={18} /> Abrir el diccionario completo</button>
      <EntryForm entry={editing} categories={categories} onClose={() => setEditing(null)} />
    </div>
  );
}

function EntryForm({ entry, categories, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, run] = useSaver();
  useEffect(() => { if (entry) setForm({ ...EMPTY, ...entry, tr: { ...(entry.tr || {}) } }); }, [entry]);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });
  const setTr = (code) => (event) => setForm({ ...form, tr: { ...form.tr, [code]: event.target.value } });
  const isNew = !entry?.id;

  const submit = (event) => {
    event.preventDefault();
    run(() => saveKriolEntry(form), isNew ? 'Entrada agregada al diccionario' : 'Entrada actualizada', onClose);
  };
  const remove = () => {
    if (!window.confirm(`¿Eliminar "${form.kriol}" del diccionario? Esta acción no se puede deshacer.`)) return;
    run(() => deleteRow('kriol_entries', form.id), 'Entrada eliminada', onClose);
  };

  return (
    <Sheet open={!!entry} onClose={onClose} title={isNew ? 'Agregar al diccionario' : 'Editar entrada'} className="tall">
      <form className="form" onSubmit={submit}>
        <label className="field"><span>En kriol *</span><input required value={form.kriol} onChange={set('kriol')} maxLength={200} placeholder="Ej. Wich paat di biich de?" /></label>
        <div className="field-row">
          <label className="field"><span>Tipo</span>
            <select value={form.kind} onChange={set('kind')}><option value="phrase">Frase / expresión</option><option value="word">Palabra</option></select>
          </label>
          <label className="field"><span>Categoría</span>
            <select value={form.categoryId || ''} onChange={set('categoryId')}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
            </select>
          </label>
        </div>
        <div className="field"><span>Traducciones</span>
          <p className="hint">Escribe al menos un idioma. Separa varias formas de decirlo con “/” (ej. “Hola / Buenas”). Usa “...” donde va un nombre o un lugar (ej. “Me llamo...” = “Mi niem...”).</p>
          {SOURCE_LANGS.map((l) => (
            <label key={l.code} className="kriol-tr-row">
              <span>{l.flag} {l.label}</span>
              <input value={form.tr[l.code] || ''} onChange={setTr(l.code)} maxLength={240} />
            </label>
          ))}
        </div>
        <label className="field"><span>Cómo se pronuncia (opcional)</span><input value={form.pron} onChange={set('pron')} maxLength={160} placeholder="Ej. wich PAAT di BIICH de" /></label>
        <label className="field"><span>Nota para el turista (opcional)</span><textarea rows="2" value={form.notes} onChange={set('notes')} maxLength={400} /></label>
        <div className="field"><span>Audio de un hablante raizal</span><AudioField value={form.audio} onChange={(audio) => setForm((f) => ({ ...f, audio }))} text={form.kriol} /></div>
        <label className="check"><input type="checkbox" checked={!!form.verified} onChange={set('verified')} /> Revisada por un hablante raizal</label>
        <label className="check"><input type="checkbox" checked={!!form.active} onChange={set('active')} /> Visible para los turistas</label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
        {!isNew && <button type="button" className="btn btn-ghost full danger" onClick={remove} disabled={busy}><Trash2 size={17} /> Eliminar entrada</button>}
      </form>
    </Sheet>
  );
}

const RECORDER_TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'];
const EXT = { 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac' };

// Graba con el micrófono o sube un archivo; se guarda en Storage (carpeta "kriol").
function AudioField({ value, onChange, text }) {
  const { notify } = useApp();
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const recRef = useRef(null);
  const canRecord = typeof window !== 'undefined' && !!window.MediaRecorder && !!navigator.mediaDevices?.getUserMedia;

  useEffect(() => () => { recRef.current?.stream?.getTracks().forEach((track) => track.stop()); }, []);

  const upload = async (blob, type) => {
    const base = type.split(';')[0];
    const file = new File([blob], `kriol.${EXT[base] || 'webm'}`, { type: base });
    if (file.size > 5 * 1024 * 1024) { notify('El audio debe pesar menos de 5 MB'); return; }
    setUploading(true);
    try { onChange(await uploadImage(file, 'kriol')); notify('Audio listo. Toca “Guardar” para conservarlo.'); }
    catch (error) { notify(`Error al subir el audio: ${error.message}`); }
    setUploading(false);
  };

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = RECORDER_TYPES.find((m) => MediaRecorder.isTypeSupported(m)) || '';
      const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      const chunks = [];
      rec.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      rec.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        const mime = rec.mimeType || type || 'audio/webm';
        if (chunks.length) upload(new Blob(chunks, { type: mime }), mime);
      };
      recRef.current = { rec, stream };
      rec.start();
      setRecording(true);
      // Límite de seguridad: 20 segundos.
      setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, 20000);
    } catch {
      notify('No se pudo usar el micrófono. Revisa los permisos del navegador.');
    }
  };
  const stop = () => { if (recRef.current?.rec.state === 'recording') recRef.current.rec.stop(); };
  const pick = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) upload(file, file.type || 'audio/mpeg');
  };

  return (
    <div className="kriol-audio-field">
      {value
        ? <audio controls src={value} preload="none" />
        : <p className="hint">Sin grabación: el turista escuchará una voz sintética aproximada.</p>}
      <div className="kriol-audio-buttons">
        {canRecord && (recording
          ? <button type="button" className="btn btn-primary btn-sm rec-on" onClick={stop}><Square size={15} fill="currentColor" /> Detener</button>
          : <button type="button" className="btn btn-light btn-sm" onClick={start} disabled={uploading}><Mic size={16} /> {value ? 'Grabar de nuevo' : 'Grabar'}</button>)}
        <label className="btn btn-light btn-sm"><Upload size={16} /> {uploading ? 'Subiendo…' : 'Subir archivo'}<input type="file" accept="audio/*" hidden onChange={pick} /></label>
        {!value && text && <button type="button" className="btn btn-ghost btn-sm" onClick={() => speak(text)}><Volume2 size={16} /> Voz sintética</button>}
        {value && <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => onChange('')}><Trash2 size={15} /> Quitar</button>}
      </div>
    </div>
  );
}

// Importación rápida: una entrada por línea, columnas separadas por "|".
function BulkForm({ open, categories, onClose }) {
  const [textValue, setTextValue] = useState('');
  const [categoryId, setCategoryId] = useState('vocabulario');
  const [kind, setKind] = useState('word');
  const [busy, run] = useSaver();
  const codes = SOURCE_LANGS.map((l) => l.code);
  const rows = textValue.split('\n').map((line) => line.split('|').map((x) => x.trim())).filter((cols) => cols[0] && cols[1]);
  const submit = (event) => {
    event.preventDefault();
    const list = rows.map(([kriol, ...trs], i) => ({
      ...EMPTY, kriol, kind, categoryId, sortOrder: 1000 + i,
      tr: Object.fromEntries(codes.map((code, j) => [code, trs[j] || ''])),
    }));
    run(() => saveKriolEntries(list), (n) => `${n} entradas agregadas`, () => { setTextValue(''); onClose(); });
  };
  return (
    <Sheet open={open} onClose={onClose} title="Agregar varias entradas" className="tall">
      <form className="form" onSubmit={submit}>
        <p className="hint">
          Una por línea, separando con “|”: <b>kriol | español | inglés | francés | portugués | alemán | italiano</b>.
          Solo el kriol y el español son obligatorios.
        </p>
        <pre className="kriol-bulk-example">{'biich | playa | beach\nGud maanin | Buenos días | Good morning | Bonjour'}</pre>
        <textarea rows="9" value={textValue} onChange={(event) => setTextValue(event.target.value)} placeholder="kriol | español | inglés" />
        <div className="field-row">
          <label className="field"><span>Tipo</span>
            <select value={kind} onChange={(event) => setKind(event.target.value)}><option value="word">Palabras</option><option value="phrase">Frases</option></select>
          </label>
          <label className="field"><span>Categoría</span>
            <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
            </select>
          </label>
        </div>
        <button className="btn btn-primary full" disabled={busy || !rows.length}>{busy ? 'Guardando…' : `Agregar ${rows.length} entrada(s)`}</button>
      </form>
    </Sheet>
  );
}
