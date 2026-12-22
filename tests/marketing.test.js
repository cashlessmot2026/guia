import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { geofenceToAlert, pickPromoScreen, visiblePromotions } from '../src/lib/promo.js';
import { DICT_KEYS } from '../src/lib/i18n.js';
import { encryptPayload } from '../cloudflare/push-worker/src/webpush.js';

const now = new Date('2026-12-21T15:00:00Z');
const screen = (id, extra = {}) => ({ id, image: `${id}.jpg`, active: true, seconds: 5, maxViews: 2, sortOrder: 1, ...extra });

test('el banner se muestra como máximo las veces elegidas por el admin', () => {
  const list = [screen('a')];
  assert.equal(pickPromoScreen(list, {}, now)?.id, 'a');
  assert.equal(pickPromoScreen(list, { a: 1 }, now)?.id, 'a');
  assert.equal(pickPromoScreen(list, { a: 2 }, now), null);
  assert.equal(pickPromoScreen([screen('a', { maxViews: null })], { a: 99 }, now)?.id, 'a');
});

test('el banner respeta orden, fechas y si está activo', () => {
  const list = [screen('b', { sortOrder: 2 }), screen('a', { sortOrder: 1, endsAt: '2026-12-20T00:00:00Z' }), screen('c', { sortOrder: 0, active: false })];
  assert.equal(pickPromoScreen(list, {}, now)?.id, 'b');
  assert.equal(pickPromoScreen([screen('x', { startsAt: '2026-12-25T00:00:00Z' })], {}, now), null);
  assert.equal(pickPromoScreen([screen('y', { maxViews: 2 }), screen('z', { sortOrder: 5 })], { y: 2 }, now)?.id, 'z');
});

test('las ofertas de un negocio oculto no se muestran', () => {
  const businesses = [{ id: 'b1', active: true }, { id: 'b2', active: false }];
  const promos = [{ id: 'p1', businessId: 'b1', active: true }, { id: 'p2', businessId: 'b2', active: true }, { id: 'p3', businessId: 'b1', active: false }];
  assert.deepEqual(visiblePromotions(promos, businesses, now).map((p) => p.id), ['p1']);
});

test('la geocerca avisa al entrar y luego espera su tiempo', () => {
  const fence = { id: 'f', active: true, lat: 12.5847, lng: -81.7006, radiusM: 150, cooldownHours: 24 };
  const near = { lat: 12.5850, lng: -81.7010, accuracy: 20 }; // ~55 m
  const far = { lat: 12.5900, lng: -81.7006, accuracy: 20 }; // ~590 m
  assert.equal(geofenceToAlert(near, [fence], {}, now)?.id, 'f');
  assert.equal(geofenceToAlert(far, [fence], {}, now), null);
  assert.equal(geofenceToAlert(near, [fence], { f: '2026-12-21T10:00:00Z' }, now), null);
  assert.equal(geofenceToAlert(near, [fence], { f: '2026-12-20T10:00:00Z' }, now)?.id, 'f');
  assert.equal(geofenceToAlert({ ...near, accuracy: 900 }, [fence], {}, now), null);
});

test('con dos geocercas avisa la más cercana', () => {
  const a = { id: 'a', active: true, lat: 12.5847, lng: -81.7006, radiusM: 500, cooldownHours: 1 };
  const b = { id: 'b', active: true, lat: 12.5851, lng: -81.7010, radiusM: 500, cooldownHours: 1 };
  assert.equal(geofenceToAlert({ lat: 12.5851, lng: -81.7010 }, [a, b], {}, now)?.id, 'b');
});

test('el mensaje push cifrado tiene el formato aes128gcm', async () => {
  const ua = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const raw = Buffer.from(await crypto.subtle.exportKey('raw', ua.publicKey));
  const body = await encryptPayload('hola', { p256dh: raw.toString('base64url'), auth: Buffer.alloc(16, 7).toString('base64url') });
  assert.equal(new DataView(body.buffer).getUint32(16), 4096);
  assert.equal(body[20], 65);
  assert.equal(body.length, 16 + 4 + 1 + 65 + 4 + 1 + 16);
});

test('los textos nuevos del turista tienen traducción', () => {
  const keys = new Set(DICT_KEYS);
  ['components/Alerts.jsx', 'screens/Offers.jsx', 'components/PromoScreen.jsx', 'screens/Itineraries.jsx'].forEach((file) => {
    const code = fs.readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
    for (const [, key] of code.matchAll(/\bt\('([^']+)'/g)) assert.ok(keys.has(key), `${file}: falta "${key}"`);
  });
});
