import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CalendarDays, ChevronRight, ListChecks, Minus, Navigation, Plus, RefreshCw, SlidersHorizontal, Sparkles, Trash2, Users, Wallet, X } from 'lucide-react';
import { useApp } from '../context.js';
import { back, go } from '../lib/router.js';
import { uid, useLocalState } from '../lib/store.js';
import { forgetClient, saveClientContact } from '../lib/api.js';
import { visitorId } from '../lib/analytics.js';
import {
  BUDGETS, MAX_DAYS, MAX_PEOPLE, PACES, dayRouteUrl, formatRange, formatCop, insertStop, isPlannable, placeName, planCost, priceOf, schedule, suggestPlan,
} from '../lib/planner.js';
import PointsMap from '../components/PointsMap.jsx';
import PlacePicker from '../components/PlacePicker.jsx';
import { PageHeader, Sheet } from '../components/ui.jsx';

const PACE_LABELS = { suave: 'Suave', normal: 'Normal', intenso: 'Intenso' };
const BUDGET_LABELS = { economico: 'Económico', medio: 'Medio', alto: 'Alto' };
const SLOT_LABELS = { breakfast: 'Desayuno', lunch: 'Almuerzo', dinner: 'Cena' };

// Puntos y categorías visibles del mapa de descanso.
function usePlanData() {
  const { catalog } = useApp();
  return useMemo(() => {
    const categories = (catalog.restCategories || []).filter((c) => c.active !== false).sort((a, b) => a.sortOrder - b.sortOrder);
    const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
    const points = (catalog.restPoints || [])
      .filter((p) => p.active !== false && p.lat != null && p.lng != null && (!p.categoryId || catById[p.categoryId]))
      .sort((a, b) => (catById[a.categoryId]?.sortOrder ?? 99) - (catById[b.categoryId]?.sortOrder ?? 99) || a.sortOrder - b.sortOrder);
    return {
      categories: categories.filter((c) => points.some((p) => p.categoryId === c.id)), catById, points,
      byId: Object.fromEntries(points.map((p) => [p.id, p])),
      prices: catalog.settings.point_prices || {}, extras: catalog.settings.plan_extras || [],
    };
  }, [catalog.restCategories, catalog.restPoints, catalog.settings]);
}

function dayDate(startDate, index, locale) {
  if (!startDate) return '';
  const [y, m, d] = startDate.split('-').map(Number);
  return new Date(y, m - 1, d + index).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
}

export default function Planner({ id }) {
  const { plans } = useApp();
  const plan = plans.find((p) => p.id === id);
  const [editing, setEditing] = useState(false);
  if (plan && !editing) return <PlanView plan={plan} onEdit={() => setEditing(true)} />;
  return <PlanForm plan={plan} onDone={() => setEditing(false)} />;
}

function Stepper({ value, min, max, onChange, label }) {
  const { t } = useApp();
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={t('Menos')}><Minus size={20} /></button>
      <b aria-live="polite">{value}</b>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={t('Más')}><Plus size={20} /></button>
    </div>
  );
}

function Choice({ options, value, onChange, label }) {
  const { t } = useApp();
  return (
    <div className="choice" role="group" aria-label={label}>
      {options.map(([key, text]) => <button type="button" key={key} aria-pressed={value === key} className={value === key ? 'selected' : ''} onClick={() => onChange(key)}>{t(text)}</button>)}
    </div>
  );
}

// ---------- Paso 1: días y gustos ----------
function PlanForm({ plan, onDone }) {
  const { t, tr, savePlan, notify } = useApp();
  const { categories, points, byId, prices, extras } = usePlanData();
  const plannable = categories.filter((c) => isPlannable(c.id));
  const [days, setDays] = useState(plan?.days.length || 3);
  const [people, setPeople] = useState(plan?.people || 2);
  const [startDate, setStartDate] = useState(plan?.startDate || '');
  const [pace, setPace] = useState(plan?.pace || 'normal');
  const [budget, setBudget] = useState(plan?.budget || 'medio');
  const [off, setOff] = useState(plan?.off || []); // categorías que no le interesan
  const [must, setMust] = useState((plan?.must || []).filter((id) => byId[id]));
  const [pickerOpen, setPickerOpen] = useState(false);

  const create = () => {
    const wanted = plannable.filter((c) => !off.includes(c.id)).map((c) => c.id);
    if (!wanted.length && !must.length) { notify(t('Elige al menos una categoría o un lugar.')); return; }
    const suggested = suggestPlan(points, { days, pace, budget, prices, must, categories: wanted.length ? wanted : ['-'], variant: 0 });
    const cost = planCost(suggested, { people, byId, prices, extras });
    const next = {
      id: plan?.id || uid(), title: plan?.title || t('Mi viaje a San Andrés'), createdAt: plan?.createdAt || new Date().toISOString(),
      startDate, people, pace, budget, off, must, variant: 0, days: suggested, costMin: cost.min, costMax: cost.max,
    };
    savePlan(next, !plan);
    notify(t('Tu itinerario está listo y guardado en este teléfono'));
    if (plan) onDone(); else go(`plan/${next.id}`, { replace: true });
  };

  return (
    <div className="screen with-cta planner">
      <PageHeader title={t('Planea tu viaje por días')} onBack={plan ? onDone : undefined} />
      <p className="screen-lead">{t('Dinos cuántos días vienes y te sugerimos qué hacer cada día')}</p>
      <div className="planner-form">
        <div className="card planner-row"><b>{t('¿Cuántos días estarás en San Andrés?')}</b><Stepper value={days} min={1} max={MAX_DAYS} onChange={setDays} label={t('¿Cuántos días estarás en San Andrés?')} /></div>
        <div className="card planner-row"><b>{t('¿Cuántas personas viajan?')}</b><Stepper value={people} min={1} max={MAX_PEOPLE} onChange={setPeople} label={t('¿Cuántas personas viajan?')} /></div>
        <div className="card"><label className="field"><span>{t('Fecha de llegada (opcional)')}</span><input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label></div>
        <div className="card planner-block"><b>{t('Ritmo del viaje')}</b><Choice label={t('Ritmo del viaje')} options={Object.keys(PACES).map((k) => [k, PACE_LABELS[k]])} value={pace} onChange={setPace} /></div>
        <div className="card planner-block"><b>{t('Presupuesto para comer')}</b><Choice label={t('Presupuesto para comer')} options={Object.keys(BUDGETS).map((k) => [k, BUDGET_LABELS[k]])} value={budget} onChange={setBudget} /></div>
        <div className="card planner-block"><b>{t('¿Qué te interesa?')}</b>
          <div className="chips">
            {plannable.map((c) => {
              const on = !off.includes(c.id);
              return <button type="button" key={c.id} aria-pressed={on} className={on ? 'selected' : ''} onClick={() => setOff(on ? [...off, c.id] : off.filter((x) => x !== c.id))}>{c.emoji} {tr(c, 'name')}</button>;
            })}
          </div>
        </div>
        <button type="button" className="card planner-must" onClick={() => setPickerOpen(true)}>
          <ListChecks size={24} />
          <span><b>{t('Lugares que no te quieres perder (opcional)')}</b><small>{must.length ? t('{n} elegidos', { n: must.length }) : t('{n} lugares', { n: points.length })}</small></span>
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="cta-bar"><button className="btn btn-primary full" onClick={create}><Sparkles size={20} /> {t('Crear mi itinerario')}</button></div>
      <Sheet open={pickerOpen} onClose={() => setPickerOpen(false)} title={t('Lugares que no te quieres perder (opcional)')} className="tall">
        <PlacePicker points={points} categories={categories} selected={must} onToggle={(p) => setMust((list) => (list.includes(p.id) ? list.filter((x) => x !== p.id) : [...list, p.id]))} />
        <div className="sheet-cta"><button className="btn btn-primary full" onClick={() => setPickerOpen(false)}>{t('{n} elegidos', { n: must.length })}</button></div>
      </Sheet>
    </div>
  );
}

// ---------- Paso 2: el itinerario ----------
function PlanView({ plan, onEdit }) {
  const { t, tr, locale, savePlan, deletePlan } = useApp();
  const data = usePlanData();
  const { byId, catById, points, categories, prices, extras } = data;
  const [day, setDay] = useState(0);
  const [activeId, setActiveId] = useState(null);
  const [adding, setAdding] = useState(false);
  const index = Math.min(day, plan.days.length - 1);
  const stops = plan.days[index].filter((id) => byId[id]);
  const rows = schedule(stops.map((id) => byId[id]));
  const cost = planCost(plan.days, { people: plan.people, byId, prices, extras });
  const dayCost = cost.perDay[index];
  const mapPoints = useMemo(() => stops.map((id, i) => ({ ...byId[id], name: placeName(byId[id]), emoji: String(i + 1), icon: '', color: catById[byId[id].categoryId]?.color || '#1668f0' })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stops.join('|'), byId, catById]);

  const commit = (days, patch = {}) => {
    const next = planCost(days, { people: plan.people, byId, prices, extras });
    savePlan({ ...plan, ...patch, days, costMin: next.min, costMax: next.max });
  };
  const setStops = (list, at = index) => commit(plan.days.map((d, i) => (i === at ? list : d)));
  const move = (i, delta) => {
    const list = [...stops];
    [list[i], list[i + delta]] = [list[i + delta], list[i]];
    setStops(list);
  };
  const toDay = (id, target) => commit(plan.days.map((d, i) => (i === index ? stops.filter((x) => x !== id) : i === target ? insertStop(d.filter((x) => byId[x]), byId[id], byId) : d)));
  const toggle = (p) => {
    if (stops.includes(p.id)) { setStops(stops.filter((x) => x !== p.id)); return; }
    commit(plan.days.map((d, i) => (i === index ? insertStop(stops, p, byId) : d.filter((x) => x !== p.id))));
  };
  const again = () => {
    if (!window.confirm(t('¿Cambiar todo el itinerario por una nueva sugerencia? Se pierden tus cambios.'))) return;
    const variant = (plan.variant || 0) + 1;
    const wanted = categories.filter((c) => isPlannable(c.id) && !(plan.off || []).includes(c.id)).map((c) => c.id);
    commit(suggestPlan(points, { days: plan.days.length, pace: plan.pace, budget: plan.budget, prices, must: plan.must || [], categories: wanted.length ? wanted : ['-'], variant }), { variant });
  };
  const remove = () => {
    if (!window.confirm(t('¿Quieres eliminar este itinerario?'))) return;
    deletePlan(plan.id);
    back('itinerarios');
  };
  const dayOf = (id) => { const i = plan.days.findIndex((d) => d.includes(id)); return i >= 0 && i !== index ? t('Día {n}', { n: i + 1 }) : ''; };

  return (
    <div className="screen planner plan-view">
      <PageHeader title={plan.title} right={<button className="icon-btn" onClick={onEdit} aria-label={t('Cambiar días y gustos')}><SlidersHorizontal size={22} /></button>} />
      <div className="plan-summary">
        <div className="plan-facts">
          <span><CalendarDays size={16} /> {t('{n} día(s)', { n: plan.days.length })}</span>
          <span><Users size={16} /> {t('{n} persona(s)', { n: plan.people })}</span>
        </div>
        <small><Wallet size={16} /> {t('Gasto aproximado')}</small>
        <b className="plan-total">{formatRange(cost)} <i>COP</i></b>
        {plan.people > 1 && <span className="plan-each">{formatRange({ min: cost.min / plan.people, max: cost.max / plan.people })} {t('por persona')}</span>}
        {cost.extras.length > 0 && (
          <details className="plan-extras">
            <summary>{t('Gastos generales')}: {formatCop(cost.extraTotal)}</summary>
            {cost.extras.map((x) => <p key={x.id}><span>{t(x.name)} <em>{formatCop(x.amount)} {t(x.scope === 'grupo' ? 'por grupo' : 'por persona')} · {t(x.per === 'viaje' ? 'todo el viaje' : 'por día')}</em></span><b>{formatCop(x.total)}</b></p>)}
          </details>
        )}
        <p className="plan-note">{cost.unknown > 0 && `${t('{n} lugar(es) sin precio confirmado', { n: cost.unknown })}. `}{t('Precios de referencia en pesos colombianos. Confirma con cada lugar.')}</p>
      </div>

      <div className="pills day-pills" role="tablist">
        {plan.days.map((_, i) => (
          <button key={i} role="tab" aria-selected={i === index} className={i === index ? 'selected' : ''} onClick={() => { setDay(i); setActiveId(null); }}>
            {t('Día {n}', { n: i + 1 })}{plan.startDate && <small>{dayDate(plan.startDate, i, locale)}</small>}
          </button>
        ))}
      </div>

      <div className="plan-grid">
        <div className="plan-stops">
          <div className="plan-day-head">
            <b>{t('Horario aproximado')}</b>
            <span>{dayCost.max > 0 ? formatRange(dayCost) : ''}</span>
          </div>
          {rows.length > 0 && rows[rows.length - 1].start >= 23 * 60 && <p className="plan-warn">{t('Este día está muy lleno. Pasa algunos lugares a otro día.')}</p>}
          {!rows.length && <p className="muted center pad">{t('Aún no hay lugares este día')}</p>}
          <ol className="plan-list">
            {rows.map(({ point: p, slot, time }, i) => {
              const price = priceOf(p, prices);
              const label = SLOT_LABELS[slot] ? t(SLOT_LABELS[slot]) : tr(catById[p.categoryId], 'name');
              return (
                <li key={p.id} className={p.id === activeId ? 'is-active' : ''}>
                  <button className="plan-stop" onClick={() => setActiveId(p.id)}>
                    <span className="plan-time">{time}</span>
                    <span className="tl-num">{i + 1}</span>
                    <span className="plan-copy"><small>{catById[p.categoryId]?.emoji} {label}</small><b>{placeName(p)}</b>
                      <em>{price ? (price.max ? `${formatRange(price)} ${t('por persona')}` : t('Gratis')) : t('Precio por confirmar')}</em></span>
                  </button>
                  <div className="plan-actions">
                    <button className="icon-btn soft" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`${t('Subir')} ${placeName(p)}`}><ArrowUp size={16} /></button>
                    <button className="icon-btn soft" disabled={i === rows.length - 1} onClick={() => move(i, 1)} aria-label={`${t('Bajar')} ${placeName(p)}`}><ArrowDown size={16} /></button>
                    {plan.days.length > 1 && (
                      <select value={index} onChange={(event) => toDay(p.id, Number(event.target.value))} aria-label={`${t('Cambiar de día')}: ${placeName(p)}`}>
                        {plan.days.map((_, d) => <option key={d} value={d}>{t('Día {n}', { n: d + 1 })}</option>)}
                      </select>
                    )}
                    <button className="icon-btn soft" onClick={() => setStops(stops.filter((x) => x !== p.id))} aria-label={`${t('Quitar')} ${placeName(p)}`}><X size={16} /></button>
                  </div>
                </li>
              );
            })}
          </ol>
          <button className="btn btn-light full" onClick={() => setAdding(true)}><Plus size={18} /> {t('Agregar lugar')}</button>
        </div>
        <div className="plan-map">
          <div className="map-frame"><PointsMap points={mapPoints} activeId={activeId} onSelect={(p) => setActiveId(p.id)} layerLabel={t('Mapa')} /></div>
          {stops.length > 0 && <a className="btn btn-primary full" href={dayRouteUrl(mapPoints)} target="_blank" rel="noopener noreferrer"><Navigation size={18} /> {t('Abrir la ruta del día en Google Maps')}</a>}
        </div>
      </div>

      <ContactCard plan={plan} />
      <div className="plan-footer">
        <button className="btn btn-light" onClick={again}><RefreshCw size={17} /> {t('Sugerir otro itinerario')}</button>
        <button className="btn btn-light" onClick={onEdit}><SlidersHorizontal size={17} /> {t('Cambiar días y gustos')}</button>
        <button className="btn btn-ghost danger" onClick={remove}><Trash2 size={17} /> {t('Eliminar itinerario')}</button>
      </div>

      <Sheet open={adding} onClose={() => setAdding(false)} title={`${t('Agregar lugar')} · ${t('Día {n}', { n: index + 1 })}`} className="tall">
        <PlacePicker points={points} categories={categories} selected={stops} onToggle={toggle} tagOf={dayOf} />
      </Sheet>
    </div>
  );
}

// Datos de contacto opcionales: solo se envían si el cliente acepta.
function ContactCard({ plan }) {
  const { t, lang, profile, setProfile, notify } = useApp();
  const [sent, setSent] = useLocalState('sax-contact', null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: profile.name || '', phone: '', email: '', country: '', consent: false, ...(sent || {}) });
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.phone.trim() && !form.email.trim()) { setError(t('Escribe tu correo o tu WhatsApp')); return; }
    setBusy(true);
    try {
      await saveClientContact({ id: visitorId(), ...form, lang, people: plan.people, arrival_date: plan.startDate || '' });
      setSent({ ...form });
      if (!profile.name) setProfile({ ...profile, name: form.name.trim().slice(0, 30) });
      setOpen(false);
      notify(t('Recibimos tus datos. ¡Gracias!'));
    } catch (e) {
      console.warn('[Clientes]', e.message);
      setError(t('No pudimos enviar tus datos. Intenta más tarde; tu itinerario sigue guardado en este teléfono.'));
    }
    setBusy(false);
  };
  const forget = async () => {
    setBusy(true);
    try {
      await forgetClient(visitorId());
      setSent(null);
      setForm({ name: '', phone: '', email: '', country: '', consent: false });
      setOpen(false);
      notify(t('Tus datos fueron borrados'));
    } catch { setError(t('No pudimos borrar tus datos. Intenta más tarde.')); }
    setBusy(false);
  };
  return (
    <div className="card contact-card">
      <button className="contact-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <b>{sent ? t('Mis datos de contacto') : t('Deja tus datos y te ayudamos con tu viaje')}</b><ChevronRight size={20} className={open ? 'is-open' : ''} />
      </button>
      {open && (
        <form className="form" onSubmit={submit}>
          <label className="field"><span>{t('Nombre completo')}</span><input required maxLength={80} value={form.name} onChange={set('name')} autoComplete="name" /></label>
          <div className="field-row">
            <label className="field"><span>WhatsApp</span><input type="tel" maxLength={30} value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
            <label className="field"><span>{t('Correo')}</span><input type="email" maxLength={120} value={form.email} onChange={set('email')} autoComplete="email" /></label>
          </div>
          <label className="field"><span>{t('País')}</span><input maxLength={60} value={form.country} onChange={set('country')} autoComplete="country-name" /></label>
          <label className="check small"><input type="checkbox" required checked={form.consent} onChange={set('consent')} /> <span>{t('Acepto que Livingsai guarde estos datos para contactarme sobre mi viaje. Puedo borrarlos cuando quiera.')}</span></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary full" disabled={busy}>{busy ? t('Enviando…') : t('Enviar mis datos')}</button>
          {sent && <button type="button" className="btn btn-ghost full danger" disabled={busy} onClick={forget}><Trash2 size={17} /> {t('Borrar mis datos')}</button>}
        </form>
      )}
    </div>
  );
}
