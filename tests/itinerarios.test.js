import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStopIndex, emojiImage, stopIdOf, stopLink, stopRow } from '../src/lib/stops.js';

test('cada tipo de parada va y vuelve de la base de datos', () => {
  assert.deepEqual(stopRow('johnny', ' 9 am '), { place_id: 'johnny', note: '9 am' });
  assert.deepEqual(stopRow('rp:abc'), { rest_point_id: 'abc', note: '' });
  assert.deepEqual(stopRow('biz:6f1c'), { business_id: '6f1c', note: '' });
  assert.equal(stopIdOf({ place_id: 'johnny' }), 'johnny');
  assert.equal(stopIdOf({ place_id: null, rest_point_id: 'abc' }), 'rp:abc');
  assert.equal(stopIdOf({ business_id: '6f1c' }), 'biz:6f1c');
  assert.equal(stopIdOf({}), null);
});

test('el índice junta lugares, puntos del mapa y aliados publicados', () => {
  const index = buildStopIndex({
    places: [{ id: 'johnny', name: 'Johnny Cay', image: 'j.jpg' }],
    restPoints: [{ id: 'p1', name: 'Gasolinera', categoryId: 'gas', lat: 12.5, lng: -81.7, note: 'Abierta 24 h' }],
    restCategories: [{ id: 'gas', name: 'Gasolineras', emoji: '⛽', color: '#f00' }],
    businesses: [{ id: 'b1', name: 'Scuba', active: true, image: 's.jpg', lat: 12.58, lng: -81.69 }, { id: 'b2', name: 'Oculto', active: false }],
  });
  assert.equal(index.johnny.stopKind, 'lugar');
  assert.equal(index['rp:p1'].name, 'Gasolinera');
  assert.ok(index['rp:p1'].image.startsWith('data:image/svg+xml;base64,'));
  assert.equal(stopLink(index['biz:b1']), 'negocio/b1');
  assert.equal(stopLink(index['rp:p1']), 'lugar/rp:p1');
  assert.equal(index['biz:b2'], undefined);
});

test('la imagen de emoji no rompe url() de CSS', () => {
  const src = emojiImage('🍹', '#0b5bd3"><script>');
  assert.ok(!/[\s()'"]/.test(src));
  assert.ok(Buffer.from(src.split(',')[1], 'base64').toString().includes('#0b5bd3script'));
});
