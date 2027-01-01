import { describe, expect, it } from 'vitest';
const { transition, transitions } = require('./stateMachine');
describe('match state machine', () => {
  it('allows only start, abandon and cancel transitions', () => {
    expect(transition('scheduled', 'start')).toBe('live');
    expect(transition('live', 'abandon')).toBe('abandoned');
    expect(transition('scheduled', 'cancel')).toBe('cancelled');
    expect(Object.keys(transitions)).toEqual(['scheduled', 'live']);
  });
  it('rejects representative invalid transitions', () => {
    expect(transition('completed', 'start')).toBeNull();
    expect(transition('scheduled', 'abandon')).toBeNull();
    expect(transition('cancelled', 'start')).toBeNull();
  });
});
