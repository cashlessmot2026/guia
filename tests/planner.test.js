import test from 'node:test';
import assert from 'node:assert/strict';
import { REST_POINTS } from '../src/data/restPoints.js';
import { dayRouteUrl, formatRange, insertStop, isClosed, planCost, priceFromNote, priceOf, roleOf, schedule, suggestPlan } from '../src/lib/planner.js';
import { countryPoint, zoneInfo } from '../src/data/timezones.js';

const byId = Object.fromEntries(REST_POINTS.map((p) => [p.id, p]));

test('lee los rangos de precio de las notas', () => {
  assert.deepEqual(priceFromNote('★ 4,6 · $40.000-60.000 · Pizza'), { min: 40000, max: 60000 });
  assert.deepEqual(priceFromNote('★ 4,7 · $60-120 k · Restaurante'), { min: 60000, max: 120000 });
  assert.deepEqual(priceFromNote('★ 3,6 · $1-20.000 · Panadería'), { min: 0, max: 20000 });
  assert.equal(priceFromNote('Museo'), null);
});

test('el precio del admin manda sobre la nota, incluso si es gratis', () => {
  const p = { id: 'x', note: '$40.000-60.000' };
  assert.deepEqual(priceOf(p, { x: { min: 0, max: 0 } }), { min: 0, max: 0 });
  assert.deepEqual(priceOf(p, {}), { min: 40000, max: 60000 });
});

test('sugiere de 1 a 15 días sin repetir lugares y sin días vacíos', () => {
  for (let days = 1; days <= 15; days += 1) {
    for (const pace of ['suave', 'normal', 'intenso']) {
      for (const variant of [0, 1, 2, 3, 7]) {
        const plan = suggestPlan(REST_POINTS, { days, pace, variant });
        const all = plan.flat();
        assert.equal(plan.length, days);
        assert.equal(new Set(all).size, all.length, `repetidos: ${days} ${pace} ${variant}`);
        plan.forEach((d) => assert.ok(d.length >= 2, `día vacío: ${days} ${pace} ${variant}`));
        all.forEach((id) => { assert.ok(byId[id]); assert.ok(!isClosed(byId[id])); assert.notEqual(roleOf(byId[id]), 'service'); });
      }
    }
  }
});

test('los 79 lugares se pueden marcar y todos quedan en el plan', () => {
  const must = REST_POINTS.map((p) => p.id);
  assert.equal(must.length, 79);
  const plan = suggestPlan(REST_POINTS, { days: 7, must });
  assert.deepEqual([...plan.flat()].sort(), [...must].sort());
});

test('cada lugar, marcado solo, siempre aparece en el plan', () => {
  REST_POINTS.forEach((p) => {
    assert.ok(suggestPlan(REST_POINTS, { days: 2, pace: 'suave', must: [p.id] }).flat().includes(p.id), p.id);
  });
});

test('respeta las categorías elegidas', () => {
  const plan = suggestPlan(REST_POINTS, { days: 3, categories: ['recorrido', 'desayunos'] });
  plan.flat().forEach((id) => assert.ok(['recorrido', 'desayunos'].includes(byId[id].categoryId)));
});

test('otra sugerencia cambia el plan', () => {
  const a = suggestPlan(REST_POINTS, { days: 3, variant: 0 });
  const b = suggestPlan(REST_POINTS, { days: 3, variant: 1 });
  assert.notDeepEqual(a, b);
});

test('el presupuesto económico no cuesta más que el alto', () => {
  const cost = (budget) => planCost(suggestPlan(REST_POINTS, { days: 4, budget }), { people: 1, byId }).max;
  assert.ok(cost('economico') <= cost('alto'));
});

test('funciona sin puntos', () => {
  assert.deepEqual(suggestPlan([], { days: 2 }), [[], []]);
});

test('calcula el costo por personas, días y gastos generales', () => {
  const points = { a: { id: 'a', note: '$10.000-20.000', categoryId: 'restaurantes' }, b: { id: 'b', note: 'Museo', categoryId: 'recorrido' } };
  const extras = [
    { id: '1', name: 'Buggy', amount: 100000, per: 'dia', scope: 'grupo' },
    { id: '2', name: 'Entrada', amount: 5000, per: 'viaje', scope: 'persona' },
    { id: '3', name: 'Sin precio', amount: 0, per: 'dia', scope: 'grupo' },
  ];
  const cost = planCost([['a', 'b'], []], { people: 3, byId: points, prices: {}, extras });
  assert.equal(cost.extraTotal, 200000 + 15000);
  assert.equal(cost.min, 30000 + 215000);
  assert.equal(cost.max, 60000 + 215000);
  assert.equal(cost.unknown, 1);
  assert.equal(formatRange(cost), '$245.000 – $275.000');
});

test('el horario avanza y respeta almuerzo, cena y bar', () => {
  suggestPlan(REST_POINTS, { days: 5 }).forEach((day) => {
    const rows = schedule(day.map((id) => byId[id]));
    rows.forEach((r, i) => {
      if (i) assert.ok(r.start > rows[i - 1].start);
      if (r.slot === 'lunch') assert.ok(r.start >= 720 && r.start < 1020, r.time);
      if (r.slot === 'dinner') assert.ok(r.start >= 1110, r.time);
      if (r.slot === 'bar') assert.ok(r.start >= 1230, r.time);
    });
  });
});

test('insertar una parada no la duplica ni la deja después de la cena', () => {
  const day = suggestPlan(REST_POINTS, { days: 1 })[0];
  const extra = REST_POINTS.find((p) => roleOf(p) === 'visit' && !day.includes(p.id));
  const next = insertStop(day, extra, byId);
  assert.equal(next.length, day.length + 1);
  assert.equal(insertStop(next, extra, byId).length, next.length);
  assert.ok(next.indexOf(extra.id) < next.length - 1);
});

test('la ruta de Google Maps usa coordenadas', () => {
  const url = dayRouteUrl(REST_POINTS.slice(1, 4));
  assert.match(url, /origin=12\.588913%2C-81\.7003179/);
  assert.match(url, /waypoints=/);
});

test('la zona horaria da el país', () => {
  assert.equal(zoneInfo('America/Bogota').country, 'CO');
  assert.equal(zoneInfo('Asia/Calcutta').country, 'IN');
  assert.equal(zoneInfo('America/Buenos_Aires').country, 'AR');
  assert.equal(zoneInfo('UTC'), null);
  assert.ok(countryPoint('US').lat > 30);
});
