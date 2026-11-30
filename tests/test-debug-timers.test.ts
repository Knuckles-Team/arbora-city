import { describe, it, expect, vi } from 'vitest';
describe('debug', () => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000_000);
  it('check date.now', () => {
    const t = Date.now();
    console.log('Date.now() =', t);
    expect(t).toBe(1_000_000_000);
  });
});
