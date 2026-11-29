// GAME-AUDIO-ROUTING-T1003 — Test: Set group priority
// T-1003: Set the priority level for an audio group

import { describe, it, expect, beforeEach } from 'vitest';
import { initAudioGroups } from '../../../src/game/audio/routing/define.js';
import {
  setGroupPriority,
  getGroupPriority,
  comparePriority,
  isHigherPriority,
  isCriticalPriority,
} from '../../../src/game/audio/routing/priority.js';

describe('T-1003: setGroupPriority', () => {
  beforeEach(() => initAudioGroups());

  it('should return error for unknown group', () => {
    const result = setGroupPriority('nonexistent', 50);
    expect(result.ok).toBe(false);
  });

  it('should set priority for existing group', () => {
    const result = setGroupPriority('sfx', 80);
    expect(result.ok).toBe(true);
    expect(getGroupPriority('sfx')).toBe(80);
  });
});

describe('T-1003: comparePriority', () => {
  beforeEach(() => initAudioGroups());

  it('should return higher priority group', () => {
    const result = comparePriority('ui', 'music');
    expect(result).toBe('ui');
  });

  it('should return equal for same priority', () => {
    initAudioGroups();
    setGroupPriority('music', 50);
    setGroupPriority('sfx', 50);
    const result = comparePriority('music', 'sfx');
    expect(result).toBe('equal');
  });

  it('should return unknown for nonexistent groups', () => {
    const result = comparePriority('a', 'b');
    expect(result).toBe('unknown');
  });
});

describe('T-1003: isHigherPriority', () => {
  beforeEach(() => initAudioGroups());

  it('should return true for higher priority', () => {
    expect(isHigherPriority('ui', 'music')).toBe(true);
  });

  it('should return false for lower priority', () => {
    expect(isHigherPriority('music', 'ui')).toBe(false);
  });
});

describe('T-1003: isCriticalPriority', () => {
  beforeEach(() => initAudioGroups());

  it('should return true for critical groups', () => {
    expect(isCriticalPriority('ui')).toBe(true);
  });

  it('should return false for non-critical groups', () => {
    expect(isCriticalPriority('music')).toBe(false);
  });
});
