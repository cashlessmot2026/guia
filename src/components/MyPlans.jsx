import { CalendarDays, ChevronRight, Sparkles } from 'lucide-react';
import { useApp } from '../context.js';
import { go } from '../lib/router.js';
import { formatRange } from '../lib/planner.js';

// Invitación a crear un itinerario por días.
export function PlannerBanner() {
  const { t } = useApp();
  return (
    <button className="planner-banner" onClick={() => go('plan')}>
      <span className="planner-banner-icon"><CalendarDays size={28} strokeWidth={2.3} /></span>
      <span className="planner-banner-copy"><b>{t('Planea tu viaje por días')}</b><small>{t('Dinos cuántos días vienes y te sugerimos qué hacer cada día')}</small></span>
      <span className="planner-banner-go"><Sparkles size={16} /> {t('Crear mi itinerario')}</span>
    </button>
  );
}

// Itinerarios por días guardados en este teléfono.
export function MyPlans() {
  const { plans, t, locale } = useApp();
  if (!plans.length) return null;
  return (
    <div className="my-plans">
      <h3 className="block-title">{t('Mis itinerarios por días')}</h3>
      {plans.map((p) => (
        <button key={p.id} className="my-plan" onClick={() => go(`plan/${p.id}`)}>
          <span className="my-plan-days">{p.days.length}<CalendarDays size={15} /></span>
          <span><b>{p.title}</b><small>{new Date(p.createdAt).toLocaleDateString(locale)} · {t('{n} día(s)', { n: p.days.length })} · {t('{n} persona(s)', { n: p.people })}</small>
            {p.costMax > 0 && <small>≈ {formatRange({ min: p.costMin, max: p.costMax })} COP</small>}</span>
          <ChevronRight size={20} className="muted-icon" />
        </button>
      ))}
    </div>
  );
}
