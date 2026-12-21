import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Pencil, RefreshCw, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context.js';
import { deleteRow, fetchClients, isMissingSql, updateClient } from '../lib/api.js';
import { whatsappUrl } from '../lib/geo.js';
import { formatRange, placeName } from '../lib/planner.js';
import { Sheet } from '../components/ui.jsx';
import { MissingSql } from './AdminAnalytics.jsx';

const fold = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const day = (value) => {
  if (!value) return '';
  // Las fechas sin hora se leen en hora local para que no se corran un día.
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
  return (String(value).length > 10 ? new Date(value) : new Date(y, m - 1, d)).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
};

function PlanItem({ plan, names }) {
  return (
    <details className="client-plan">
      <summary><b>{plan.title}</b><small>{plan.days} día(s) · {plan.people} persona(s){Number(plan.cost_max) > 0 ? ` · ${formatRange({ min: Number(plan.cost_min), max: Number(plan.cost_max) })}` : ''}{plan.start_date ? ` · llega ${day(plan.start_date)}` : ''} · creado {day(plan.created_at)}</small></summary>
      {(Array.isArray(plan.stops) ? plan.stops : []).map((stops, i) => (
        <p key={i}><b>Día {i + 1}:</b> {(Array.isArray(stops) ? stops : []).map((id) => names[id] || String(id)).join(' → ') || 'sin lugares'}</p>
      ))}
    </details>
  );
}

export default function ClientsAdmin() {
  const { catalog, notify } = useApp();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const names = useMemo(() => Object.fromEntries((catalog.restPoints || []).map((p) => [p.id, placeName(p)])), [catalog.restPoints]);
  const load = async () => { try { setData(await fetchClients()); setError(null); } catch (e) { setError(e); } };
  useEffect(() => { load(); }, []);

  if (error && isMissingSql(error)) return <div className="adm-body"><MissingSql /></div>;
  if (error) return <div className="adm-body"><p className="form-error">No se pudieron cargar los clientes: {error.message}</p><button className="btn btn-light full" onClick={load}><RefreshCw size={17} /> Reintentar</button></div>;
  if (!data) return <div className="adm-body"><p className="muted center">Cargando clientes…</p></div>;

  const plansOf = (id) => data.plans.filter((p) => p.visitor_id === id);
  const ids = new Set(data.clients.map((c) => c.id));
  const anonymous = data.plans.filter((p) => !ids.has(p.visitor_id));
  const term = fold(q.trim());
  const list = data.clients.filter((c) => !term || fold(`${c.name} ${c.email} ${c.phone} ${c.country} ${c.admin_notes}`).includes(term));
  const done = async (message) => { setEditing(null); await load(); notify(message); };

  return (
    <div className="adm-body">
      <p className="hint">Aquí están los clientes que dejaron sus datos al crear su itinerario y aceptaron que los contactes. Las solicitudes a negocios siguen en la pestaña Reservas.</p>
      <label className="search-pill on-light"><Search size={20} /><input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Buscar por nombre, correo o país" aria-label="Buscar cliente" /></label>
      {data.clients.length >= 1000 && <p className="hint">Se muestran los 1.000 clientes más recientes.</p>}
      {!list.length && <p className="muted center">{data.clients.length ? 'Sin resultados' : 'Aún no hay clientes con datos.'}</p>}
      {list.map((c) => (
        <div key={c.id} className="adm-card client-card">
          <div className="client-head">
            <div><b>{c.name}</b><small>{[c.country, c.people && `${c.people} persona(s)`, c.arrival_date && `llega ${day(c.arrival_date)}`].filter(Boolean).join(' · ') || `Registrado ${day(c.created_at)}`}</small></div>
            {c.phone && <a className="icon-btn soft" href={whatsappUrl(c.phone)} target="_blank" rel="noopener noreferrer" aria-label={`Escribir a ${c.name} por WhatsApp`}><MessageCircle size={17} /></a>}
            <button className="icon-btn soft" onClick={() => setEditing(c)} aria-label={`Editar a ${c.name}`}><Pencil size={16} /></button>
          </div>
          <p>{c.phone && <a href={`tel:${c.phone}`}>{c.phone}</a>}{c.phone && c.email && ' · '}{c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}</p>
          {c.admin_notes && <p className="client-notes">{c.admin_notes}</p>}
          {plansOf(c.id).map((p) => <PlanItem key={p.id} plan={p} names={names} />)}
        </div>
      ))}
      {anonymous.length > 0 && (
        <details className="adm-group">
          <summary><b>Itinerarios sin datos de contacto ({anonymous.length})</b><small>Visitantes que crearon un itinerario y no dejaron sus datos</small></summary>
          <div className="adm-group-body">
            {anonymous.slice(0, 100).map((p) => <PlanItem key={p.id} plan={p} names={names} />)}
            {anonymous.length > 100 && <p className="hint">Se muestran los 100 más recientes.</p>}
          </div>
        </details>
      )}
      <ClientForm client={editing} onClose={() => setEditing(null)} onDone={done} />
    </div>
  );
}

function ClientForm({ client, onClose, onDone }) {
  const { notify } = useApp();
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (client) setForm(client); }, [client]);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });
  const act = async (fn, message) => {
    setBusy(true);
    try { await fn(); await onDone(message); } catch (e) { notify(`No se pudo guardar: ${e.message}`); }
    setBusy(false);
  };
  const remove = () => {
    if (!window.confirm(`¿Eliminar los datos de ${client.name}? Su itinerario queda sin nombre. Esta acción no se puede deshacer.`)) return;
    act(() => deleteRow('clients', client.id), 'Cliente eliminado');
  };
  return (
    <Sheet open={!!client} onClose={onClose} title="Editar cliente" className="tall">
      <form className="form" onSubmit={(event) => { event.preventDefault(); act(() => updateClient(form), 'Cliente actualizado'); }}>
        <label className="field"><span>Nombre *</span><input required maxLength={80} value={form.name || ''} onChange={set('name')} /></label>
        <div className="field-row">
          <label className="field"><span>WhatsApp</span><input type="tel" maxLength={30} value={form.phone || ''} onChange={set('phone')} /></label>
          <label className="field"><span>Correo</span><input type="email" maxLength={120} value={form.email || ''} onChange={set('email')} /></label>
        </div>
        <label className="field"><span>País</span><input maxLength={60} value={form.country || ''} onChange={set('country')} /></label>
        <div className="field-row">
          <label className="field"><span>Fecha de llegada</span><input type="date" value={form.arrival_date || ''} onChange={set('arrival_date')} /></label>
          <label className="field"><span>Personas</span><input type="number" min="1" max="50" value={form.people || ''} onChange={set('people')} /></label>
        </div>
        <label className="field"><span>Notas privadas (solo las ve el administrador)</span><textarea rows="4" maxLength={1000} value={form.admin_notes || ''} onChange={set('admin_notes')} /></label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Guardando…' : 'Guardar cliente'}</button>
        <button type="button" className="btn btn-ghost full danger" onClick={remove} disabled={busy}><Trash2 size={17} /> Eliminar cliente</button>
      </form>
    </Sheet>
  );
}
