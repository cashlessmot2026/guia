// Motor del Traductor Turístico Kriol Raizal.
// No existe un traductor automático para el kriol sanandresano, así que la
// traducción sale del diccionario que mantiene el admin:
//   1. frase exacta (o con un hueco "..." para nombres y lugares),
//   2. frase parecida (errores de escritura, palabras de más o de menos),
//   3. palabra por palabra, avisando que puede no sonar natural.

export const SOURCE_LANGS = [
  { code: 'es', label: 'Español', flag: '🇪🇸', speech: 'es-CO' },
  { code: 'en', label: 'English', flag: '🇺🇸', speech: 'en-US' },
  { code: 'fr', label: 'Français', flag: '🇫🇷', speech: 'fr-FR' },
  { code: 'pt', label: 'Português', flag: '🇧🇷', speech: 'pt-BR' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪', speech: 'de-DE' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹', speech: 'it-IT' },
];
export const KRIOL = 'kriol';
// El kriol es de base inglesa: para dictar o leer en voz alta se usa una voz en inglés.
const KRIOL_SPEECH = 'en-US';

export const speechLang = (code) => (code === KRIOL ? KRIOL_SPEECH : SOURCE_LANGS.find((l) => l.code === code)?.speech || 'en-US');

const SLOT = '§';
export function clean(text) {
  return String(text || '')
    .replace(/\.\.\.|…/g, ` ${SLOT} `)
    .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`´]/g, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^\p{L}\p{N}§]+/gu, ' ')
    .trim();
}
const tokens = (text) => clean(text).split(' ').filter(Boolean);
export const variantsOf = (text) => String(text || '').split(/\s*[/;]\s*/).map((v) => v.trim()).filter(Boolean);

// Texto de la entrada en un idioma ('kriol' o código de idioma).
export const entryText = (entry, code) => (code === KRIOL ? entry.kriol : entry.tr?.[code]) || '';
const firstVariant = (text) => (variantsOf(text)[0] || '').replace(/\s*\([^)]*\)/g, '').trim();

function bigrams(s) {
  const out = new Map();
  const str = ` ${s} `;
  for (let i = 0; i < str.length - 1; i += 1) { const g = str.slice(i, i + 2); out.set(g, (out.get(g) || 0) + 1); }
  return out;
}
function dice(a, b) {
  if (!a.length || !b.length) return 0;
  const A = bigrams(a); const B = bigrams(b);
  let inter = 0; let total = 0;
  A.forEach((n, g) => { inter += Math.min(n, B.get(g) || 0); total += n; });
  B.forEach((n) => { total += n; });
  return (2 * inter) / total;
}
function tokenDice(a, b) {
  if (!a.length || !b.length) return 0;
  const setB = new Set(b);
  const common = new Set(a.filter((x) => setB.has(x))).size;
  return (2 * common) / (new Set(a).size + setB.size);
}
const similarity = (q, v) => 0.6 * tokenDice(q, v) + 0.4 * dice(q.join(' '), v.join(' '));

// Índice por idioma de origen: se calcula una vez por lista de entradas.
export function buildIndex(entries, from) {
  const items = [];
  const exact = new Map();
  entries.forEach((entry) => {
    variantsOf(entryText(entry, from)).forEach((raw) => {
      const toks = tokens(raw);
      if (!toks.length) return;
      const slotAt = toks.indexOf(SLOT);
      const item = { entry, raw, toks: toks.filter((t) => t !== SLOT), slot: slotAt >= 0 ? { before: toks.slice(0, slotAt), after: toks.slice(slotAt + 1) } : null };
      items.push(item);
      if (!item.slot) {
        const key = item.toks.join(' ');
        const prev = exact.get(key);
        // Para palabra por palabra se prefiere la entrada de tipo "palabra".
        if (!prev || (prev.entry.kind !== 'word' && entry.kind === 'word')) exact.set(key, item);
      }
    });
  });
  return { from, items, exact };
}

const sameStart = (q, p) => p.every((t, i) => q[i] === t);
const sameEnd = (q, s) => s.every((t, i) => q[q.length - s.length + i] === t);
const fillSlot = (text, filler) => text.replace(/\s*(\.\.\.|…)\s*/, filler ? ` ${filler} ` : ' ... ').replace(/\s+([,.?!])/g, '$1').replace(/\s{2,}/g, ' ').trim();

// Artículos que se omiten al traducir palabra por palabra (sin tildes, "el" se confundiría con "él").
const SKIP = {
  es: ['el', 'la', 'los', 'las', 'lo'], en: ['the'], fr: ['le', 'la', 'les', 'l'], pt: ['o', 'a', 'os', 'as'],
  de: ['der', 'die', 'das', 'den', 'dem', 'des'], it: ['il', 'lo', 'la', 'i', 'gli', 'le', 'l'],
};

function wordByWord(q, index, out) {
  const pieces = [];
  const skip = new Set(SKIP[index.from] || []);
  let hits = 0;
  let skipped = 0;
  for (let i = 0; i < q.length;) {
    let found = null;
    for (let n = Math.min(4, q.length - i); n >= (skip.has(q[i]) ? 2 : 1) && !found; n -= 1) {
      const item = index.exact.get(q.slice(i, i + n).join(' '));
      if (item) found = { item, n };
    }
    if (found) {
      pieces.push({ src: q.slice(i, i + found.n).join(' '), out: firstVariant(out(found.item.entry)), entry: found.item.entry });
      hits += found.n; i += found.n;
    } else if (skip.has(q[i])) {
      pieces.push({ src: q[i], out: '', skip: true }); skipped += 1; i += 1;
    } else {
      pieces.push({ src: q[i], out: null }); i += 1;
    }
  }
  return { pieces, hits, total: q.length - skipped };
}

// Devuelve { mode: 'exact'|'similar'|'words'|'none', text, entry, matched, pieces, suggestions }.
function translateOne(input, index, to) {
  const q = tokens(input);
  if (!q.length) return null;
  const words = String(input).replace(/[¿?¡!.,;:]+/g, ' ').trim().split(/\s+/);
  const out = (entry) => entryText(entry, to);

  // 1. Exacta o con hueco.
  for (const item of index.items) {
    if (!item.slot && item.toks.join(' ') === q.join(' ')) return { mode: 'exact', text: out(item.entry), entry: item.entry, matched: item.raw, suggestions: [] };
  }
  for (const item of index.items) {
    if (!item.slot) continue;
    const { before, after } = item.slot;
    if (q.length > before.length + after.length && sameStart(q, before) && sameEnd(q, after)) {
      const original = words.slice(before.length, words.length - after.length).join(' ');
      // Lo que va en el hueco se traduce palabra por palabra; los nombres propios quedan igual.
      const fillerToks = tokens(original);
      const inner = wordByWord(fillerToks, index, out);
      // Las palabras sin traducción (nombres, lugares) se dejan tal como se escribieron.
      const originals = original.split(/\s+/);
      const sameLength = originals.length === fillerToks.length;
      const filler = inner.hits
        ? inner.pieces.filter((p) => !p.skip).map((p) => p.out || (sameLength && !p.src.includes(' ') ? originals[fillerToks.indexOf(p.src)] : p.src)).join(' ')
        : original;
      return { mode: 'exact', slot: true, text: fillSlot(firstVariant(out(item.entry)) || out(item.entry), filler), entry: item.entry, matched: fillSlot(item.raw, original), suggestions: [] };
    }
  }

  // 2. Parecida.
  const scored = new Map();
  index.items.forEach((item) => {
    const score = similarity(q, item.toks);
    const prev = scored.get(item.entry.id);
    if (!prev || score > prev.score) scored.set(item.entry.id, { item, score });
  });
  const ranked = [...scored.values()].sort((a, b) => b.score - a.score);
  const best = ranked[0];
  const suggestions = (skip) => ranked.filter((r) => r.score >= 0.42 && r.item.entry.id !== skip).slice(0, 3).map((r) => r.item.entry);
  if (best && best.score >= 0.74) {
    return { mode: 'similar', text: out(best.item.entry), entry: best.item.entry, matched: best.item.raw, suggestions: suggestions(best.item.entry.id) };
  }

  // 3. Palabra por palabra (busca primero grupos de hasta 4 palabras).
  const { pieces, hits, total } = wordByWord(q, index, out);
  if (hits && hits / Math.max(total, 1) >= 0.5) {
    return { mode: 'words', text: pieces.filter((p) => !p.skip).map((p) => p.out || p.src).join(' '), pieces, suggestions: suggestions(null) };
  }
  return { mode: 'none', text: '', suggestions: suggestions(null) };
}

const RANK = { exact: 0, similar: 1, words: 2 };

// Traduce la frase completa; si tiene varias partes ("me llamo Juan, quiero agua"),
// traduce cada parte por separado y las une.
export function translate(input, index, to) {
  const whole = translateOne(input, index, to);
  if (!whole || (whole.mode === 'exact' && !whole.slot)) return whole;
  const split = (re) => String(input).split(re).map((x) => x.trim()).filter((x) => tokens(x).length);
  // Primero por oraciones; si es una sola, por comas.
  let segments = split(/[.;!?¿¡]+/);
  if (segments.length < 2) segments = split(/[,.;!?¿¡]+/);
  if (segments.length < 2) return whole;
  const parts = segments.map((x) => translate(x, index, to));
  if (parts.some((p) => !p || p.mode === 'none')) return whole;
  const mode = parts.reduce((worst, p) => (RANK[p.mode] > RANK[worst] ? p.mode : worst), 'exact');
  const textOf = (p) => (p.mode === 'words' ? p.text : firstVariant(p.text) || p.text);
  return {
    mode,
    text: parts.map(textOf).reduce((acc, x) => (acc ? `${acc}${/[?!.,]$/.test(acc) ? ' ' : ', '}${x}` : x), ''),
    matched: parts.map((p) => p.matched || segments[parts.indexOf(p)]).join(', '),
    pieces: parts.flatMap((p, i) => [...(p.mode === 'words' ? p.pieces : [{ src: segments[i], out: textOf(p) }]), ...(i < parts.length - 1 ? [{ src: ',', out: ',' }] : [])]),
    suggestions: [],
  };
}

// Búsqueda del diccionario en todos los idiomas a la vez.
export function searchEntries(entries, term) {
  const q = clean(term);
  if (!q) return entries;
  const qt = q.split(' ');
  return entries
    .map((entry) => {
      const hay = clean([entry.kriol, ...Object.values(entry.tr || {}), entry.notes].join(' '));
      const all = qt.every((t) => hay.includes(t));
      const starts = clean(entry.kriol).startsWith(q) || Object.values(entry.tr || {}).some((v) => variantsOf(v).some((x) => clean(x).startsWith(q)));
      return { entry, score: (all ? 1 : 0) + (starts ? 1 : 0) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.entry);
}

// ---------- Voz ----------
export const AUDIO_CACHE = 'sax-audio';
let current = null;

export function stopSpeaking() {
  if (current) { current.pause(); current = null; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

async function audioBlob(url) {
  if ('caches' in window) {
    const hit = await (await caches.open(AUDIO_CACHE)).match(url);
    if (hit) return hit.blob();
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.blob();
}

function pickVoice(lang) {
  const voices = window.speechSynthesis.getVoices();
  const base = lang.slice(0, 2);
  const prefs = lang === KRIOL_SPEECH ? ['en-JM', 'en-TT', 'en-GB', 'en-US'] : [lang];
  for (const p of prefs) {
    const v = voices.find((x) => x.lang.replace('_', '-').toLowerCase() === p.toLowerCase());
    if (v) return v;
  }
  return voices.find((x) => x.lang.toLowerCase().startsWith(base)) || null;
}

// Reproduce la grabación del hablante raizal si existe; si no, una voz sintética.
// Devuelve 'audio', 'tts' o null (sin voz disponible).
export async function speak(text, code = KRIOL, audioUrl = '') {
  stopSpeaking();
  if (audioUrl) {
    try {
      const url = URL.createObjectURL(await audioBlob(audioUrl));
      const audio = new Audio(url);
      audio.onended = () => URL.revokeObjectURL(url);
      current = audio;
      await audio.play();
      return 'audio';
    } catch (error) {
      console.warn('[Kriol] no se pudo reproducir el audio, uso voz sintética:', error?.message || error);
    }
  }
  if (!('speechSynthesis' in window) || !text) return null;
  const lang = speechLang(code);
  const utter = new SpeechSynthesisUtterance(String(text).replace(/\.\.\.|…/g, ', '));
  const voice = pickVoice(lang);
  if (voice) utter.voice = voice;
  utter.lang = voice?.lang || lang;
  utter.rate = code === KRIOL ? 0.82 : 0.95;
  window.speechSynthesis.speak(utter);
  return 'tts';
}

export const canListen = () => typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);

// Dictado por voz. Devuelve una función para detenerlo.
export function listen(code, { onText, onEnd, onError }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { onError?.('unsupported'); return () => {}; }
  const rec = new SR();
  rec.lang = speechLang(code);
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  let finalText = '';
  rec.onresult = (event) => {
    finalText = Array.from(event.results).map((r) => r[0].transcript).join(' ');
    onText?.(finalText, event.results[event.results.length - 1].isFinal);
  };
  rec.onerror = (event) => onError?.(event.error);
  rec.onend = () => onEnd?.(finalText);
  try { rec.start(); } catch (error) { onError?.(error.message); }
  return () => { try { rec.stop(); } catch { /* ya detenido */ } };
}

// ---------- Sin conexión ----------
export async function countSavedAudios(urls) {
  if (!('caches' in window) || !urls.length) return 0;
  const cache = await caches.open(AUDIO_CACHE);
  const hits = await Promise.all(urls.map((u) => cache.match(u)));
  return hits.filter(Boolean).length;
}

export async function saveAudiosOffline(urls, onProgress) {
  if (!('caches' in window)) throw new Error('Este navegador no permite guardar archivos sin conexión');
  const cache = await caches.open(AUDIO_CACHE);
  let done = 0; let failed = 0;
  for (const url of urls) {
    try {
      if (!(await cache.match(url))) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        await cache.put(url, res);
      }
    } catch { failed += 1; }
    done += 1;
    onProgress?.(done, urls.length);
  }
  return { done, failed };
}
