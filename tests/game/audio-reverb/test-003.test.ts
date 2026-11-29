// GAME-AUDIO-REVERB-T1003 — Test: Adjust reverb decay
// T-1003: Adjust reverb decay time

import { describe, it, expect } from 'vitest';
import { adjustDecay } from '../../../src/game/audio/reverb/decay.js';

describe('T-1003: adjustDecay', () => {
  it('should return error for unknown source', () => {
    const result = adjustDecay('nonexistent', 2.0);
    expect(result.ok).toBe(false);
  });
});
