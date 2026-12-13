import { describe, expect, it } from 'vitest';
const { getConfig } = require('./env');

describe('server environment', () => {
  it('requires a 32-character JWT secret', () => {
    expect(() => getConfig({ CLIENT_ORIGIN: 'http://localhost:5173' })).toThrow('JWT_SECRET');
    expect(() => getConfig({ JWT_SECRET: 'too-short', CLIENT_ORIGIN: 'http://localhost:5173' }))
      .toThrow('JWT_SECRET');
  });

  it('rejects wildcard client origins', () => {
    expect(() => getConfig({ JWT_SECRET: 'x'.repeat(32), CLIENT_ORIGIN: '*' }))
      .toThrow('CLIENT_ORIGIN');
  });
});
