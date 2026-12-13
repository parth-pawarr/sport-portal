import { describe, expect, it, vi } from 'vitest';
const { requireRole } = require('./requireRole');

describe('requireRole', () => {
  it('allows a user with an explicitly permitted role', () => {
    const next = vi.fn();
    requireRole('admin')({ user: { role: 'admin' } }, {}, next);
    expect(next).toHaveBeenCalledWith();
  });
});
