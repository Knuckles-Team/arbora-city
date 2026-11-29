// GAME-AUDIO-ROUTING-T1001 — Test: Define audio groups
// T-1001: Define audio output groups

import { describe, it, expect } from 'vitest';
import {
  initAudioGroups,
  defineAudioGroup,
  getAudioGroup,
  getAllAudioGroups,
  hasAudioGroup,
} from '../../../src/game/audio/routing/define.js';

describe('T-1001: initAudioGroups', () => {
  it('should initialize built-in groups', () => {
    initAudioGroups();
    expect(hasAudioGroup('voice')).toBe(true);
    expect(hasAudioGroup('sfx')).toBe(true);
    expect(hasAudioGroup('music')).toBe(true);
    expect(hasAudioGroup('ambient')).toBe(true);
    expect(hasAudioGroup('vehicle')).toBe(true);
    expect(hasAudioGroup('ui')).toBe(true);
    expect(hasAudioGroup('explosion')).toBe(true);
    expect(hasAudioGroup('footsteps')).toBe(true);
  });
});

describe('T-1001: defineAudioGroup', () => {
  it('should define a custom group', () => {
    defineAudioGroup('custom', 50);
    expect(hasAudioGroup('custom')).toBe(true);
    const group = getAudioGroup('custom');
    expect(group?.name).toBe('custom');
    expect(group?.priority).toBe(50);
  });
});

describe('T-1001: getAudioGroup', () => {
  it('should return undefined for unknown group', () => {
    expect(getAudioGroup('nonexistent')).toBeUndefined();
  });
});

describe('T-1001: getAllAudioGroups', () => {
  it('should return all groups', () => {
    initAudioGroups();
    defineAudioGroup('custom', 50);
    const groups = getAllAudioGroups();
    expect(groups.length).toBeGreaterThanOrEqual(8);
  });
});
