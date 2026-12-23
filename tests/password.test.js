import test from 'node:test';
import assert from 'node:assert/strict';
import { changePassword, passwordProblem } from '../src/lib/password.js';

const fakeAuth = (loginError = null, updateError = null) => {
  const calls = [];
  return {
    calls,
    signInWithPassword: async () => { calls.push('login'); return { error: loginError }; },
    updateUser: async (data) => { calls.push(['update', data.password]); return { error: updateError }; },
    signOut: async (options) => { calls.push(['signOut', options.scope]); return { error: null }; },
  };
};
const data = { email: 'a@b.co', current: 'vieja-123', next: 'nueva-4567' };

test('valida la contraseña nueva antes de enviarla', () => {
  assert.match(passwordProblem({ current: '', next: 'x', repeat: 'x' }), /actual/);
  assert.match(passwordProblem({ current: 'a', next: 'corta', repeat: 'corta' }), /al menos 8/);
  assert.match(passwordProblem({ current: 'a', next: 'larga-123', repeat: 'larga-124' }), /no coinciden/);
  assert.match(passwordProblem({ current: 'igual-123', next: 'igual-123', repeat: 'igual-123' }), /distinta/);
  assert.equal(passwordProblem({ current: 'a', next: 'larga-123', repeat: 'larga-123' }), '');
});

test('no cambia nada si la contraseña actual es incorrecta', async () => {
  const auth = fakeAuth({ code: 'invalid_credentials', message: 'Invalid login credentials' });
  await assert.rejects(changePassword(auth, data), /actual no es correcta/);
  assert.deepEqual(auth.calls, ['login']);
});

test('cambia la contraseña y cierra solo las otras sesiones', async () => {
  const auth = fakeAuth();
  await changePassword(auth, data);
  assert.deepEqual(auth.calls, ['login', ['update', 'nueva-4567'], ['signOut', 'others']]);
});

test('explica en español si Supabase rechaza la nueva', async () => {
  await assert.rejects(changePassword(fakeAuth(null, { code: 'weak_password', message: 'weak' }), data), /muy débil/);
});
