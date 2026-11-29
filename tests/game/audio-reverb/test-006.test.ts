// GAME-AUDIO-REVERB-T1006 — Test: Transition reverb
// T-1006: Transition between reverb types smoothly

import { describe, it, expect } from 'vitest';
import { transitionReverb, tickTransition } from '../../../src/game/audio/reverb/transition.js';
import { initReverbTypes } from '../../../src/game/audio/reverb/define.js';

describe('T-1006: transitionReverb', () => {
  it('should return error without audio context', () => {
    initReverbTypes();
    const result = transitionReverb('source-1', 'room', 'hall', 500);
    expect(result.ok).toBe(false);
  });
});

describe('T-1006: tickTransition', () => {
  it('should return 0 when no transition active', () => {
    const weight = tickTransition('nonexistent');
    expect(weight).toBe(0);
  });
});
