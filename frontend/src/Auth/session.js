const TOKEN_KEY = 'rentsmart.auth.token';
const ROLE_KEY = 'rentsmart.auth.role';

export function saveSession(data) {
  if (
    typeof data.token !== 'string' ||
    !data.token ||
    !data.user ||
    !['tenant', 'landlord'].includes(data.user.role)
  ) {
    throw new Error('The login response did not contain valid session data.');
  }

  sessionStorage.setItem(TOKEN_KEY, data.token);
  sessionStorage.setItem(ROLE_KEY, data.user.role);
}

export function getSession() {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (!token) {
    return null;
  }

  return {
    token,
    role: sessionStorage.getItem(ROLE_KEY),
  };
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(ROLE_KEY);
}
