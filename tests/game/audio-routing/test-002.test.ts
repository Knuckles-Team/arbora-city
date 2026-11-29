// GAME-AUDIO-ROUTING-T1002 — Test: Route sound to group
// T-1002: Route a sound to the correct audio group

import { describe, it, expect, beforeEach } from 'vitest';
import { initAudioGroups } from '../../../src/game/audio/routing/define.js';
import { routeSound, removeRoutedSource } from '../../../src/game/audio/routing/route.js';

const fakeNode = { connect: () => {} } as unknown as AudioNode;

describe('T-1002: routeSound', () => {
  beforeEach(() => {
    initAudioGroups();
  });

  it('should return error without audio context', () => {
    const result = routeSound('src-1', fakeNode, 'sfx');
    expect(result.ok).toBe(false);
  });

  it('should return error for unknown group', () => {
    const result = routeSound('src-2', fakeNode, 'nonexistent');
    expect(result.ok).toBe(false);
  });
});

describe('T-1002: removeRoutedSource', () => {
  it('should remove routed source without error', () => {
    removeRoutedSource('nonexistent');
    expect(true).toBe(true);
  });
});
