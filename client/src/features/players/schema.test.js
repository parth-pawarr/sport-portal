import { describe, expect, it } from 'vitest';
import { playerProfileSchema } from './schema.js';

describe('player profile validation', () => {
  it('accepts valid profile values', () => {
    expect(
      playerProfileSchema.safeParse({
        enrollment_no: 'EN-001',
        department: 'Computer Science',
        year: '2',
        phone: '+919876543210',
      }).success,
    ).toBe(true);
  });

  it('rejects invalid year and phone values', () => {
    const result = playerProfileSchema.safeParse({
      enrollment_no: 'EN-001',
      department: 'CS',
      year: 7,
      phone: '123',
    });
    expect(result.success).toBe(false);
  });
});
