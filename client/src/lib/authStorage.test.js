import { beforeEach, describe, expect, it } from 'vitest';
import { authStorageKey, readAuth, saveAuth } from './authStorage.js';

describe('auth storage', () => {
  beforeEach(() => window.localStorage.clear());

  it('stores a token until its expiry time', () => {
    const auth = { token: 'signed-token', expiresAt: Date.now() + 60_000, user: { role: 'player' } };
    saveAuth(auth);
    expect(readAuth()).toEqual(auth);
  });

  it('clears an expired token', () => {
    saveAuth({ token: 'expired-token', expiresAt: Date.now() - 1, user: { role: 'player' } });
    expect(readAuth()).toBeNull();
    expect(window.localStorage.getItem(authStorageKey)).toBeNull();
  });
});
