export const authStorageKey = 'sports-portal-auth';

function removeStoredAuth() {
  try {
    if (typeof window !== 'undefined') window.localStorage.removeItem(authStorageKey);
  } catch {
    return;
  }
}

export function readAuth() {
  try {
    if (typeof window === 'undefined') return null;
    const value = JSON.parse(window.localStorage.getItem(authStorageKey) ?? 'null');
    if (!value?.token || !Number.isFinite(value.expiresAt) || value.expiresAt <= Date.now()) {
      removeStoredAuth();
      return null;
    }
    return value;
  } catch {
    removeStoredAuth();
    return null;
  }
}

export function saveAuth(value) {
  window.localStorage.setItem(authStorageKey, JSON.stringify(value));
}

export function clearAuth() {
  removeStoredAuth();
}
