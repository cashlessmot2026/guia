// Cambio de contraseña del administrador (Panel Admin → Ajustes).
export const MIN_PASSWORD = 8;

export function passwordProblem({ current, next, repeat }) {
  if (!current) return 'Escribe tu contraseña actual.';
  if (next.length < MIN_PASSWORD) return `La contraseña nueva debe tener al menos ${MIN_PASSWORD} caracteres.`;
  if (next !== repeat) return 'Las dos contraseñas nuevas no coinciden.';
  if (next === current) return 'La contraseña nueva debe ser distinta de la actual.';
  return '';
}

const MESSAGES = {
  same_password: 'La contraseña nueva debe ser distinta de la actual.',
  weak_password: 'Esa contraseña es muy débil. Usa una más larga, con letras, números y símbolos.',
  over_request_rate_limit: 'Demasiados intentos. Espera unos minutos.',
};
const fail = (error, fallback) => { throw new Error(MESSAGES[error.code] || fallback || error.message); };

// Primero comprueba la contraseña actual: así nadie puede cambiarla desde un
// computador que quedó con la sesión abierta.
export async function changePassword(auth, { email, current, next }) {
  const login = await auth.signInWithPassword({ email, password: current });
  if (login.error) fail(login.error, login.error.code === 'invalid_credentials' ? 'La contraseña actual no es correcta.' : '');
  const { error } = await auth.updateUser({ password: next });
  if (error) fail(error);
  await auth.signOut({ scope: 'others' }); // si falla, la contraseña ya quedó cambiada
}
