import { describe, expect, it } from 'vitest';
const { mysqlDialectOptions } = require('./mysqlDialectOptions');

describe('mysqlDialectOptions', () => {
  it('allows public key retrieval only when opted in for loopback', () => {
    expect(mysqlDialectOptions({ DB_HOST: '127.0.0.1', DB_ALLOW_PUBLIC_KEY_RETRIEVAL: 'true' }))
      .toEqual({ allowPublicKeyRetrieval: true });
    expect(() => mysqlDialectOptions({ DB_HOST: 'db.example.com', DB_ALLOW_PUBLIC_KEY_RETRIEVAL: 'true' }))
      .toThrow('loopback');
  });
});
