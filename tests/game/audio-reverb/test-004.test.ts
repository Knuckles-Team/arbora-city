// GAME-AUDIO-REVERB-T1004 — Test: Adjust reverb pre-delay
// T-1004: Adjust reverb pre-delay time

import { describe, it, expect } from 'vitest';
import { adjustPreDelay } from '../../../src/game/audio/reverb/predelay.js';

describe('T-1004: adjustPreDelay', () => {
  it('should return error for unknown source', () => {
    const result = adjustPreDelay('nonexistent', 0.02);
    expect(result.ok).toBe(false);
  });
});
