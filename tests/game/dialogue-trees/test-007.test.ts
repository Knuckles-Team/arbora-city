// GAME-DIALOGUE-TREES-R007 — Test: Check conditions
// T-1007: Conditions evaluated

import { describe, it, expect } from 'vitest';
import { createCondition, flagCondition, variableCondition, evaluateCondition, evaluateAllConditions, filterValidConditions } from '../../../src/game/dialogue/dialogue/conditions.js';
import { createDialogueState } from '../../../src/game/dialogue/dialogue/start.js';

describe('GAME-DIALOGUE-TREES-R007 — Check conditions', () => {
  it('should evaluate a custom condition', () => {
    const cond = createCondition('test', () => true);
    expect(evaluateCondition(cond, createDialogueState())).toBe(true);
  });

  it('should evaluate a flag condition', () => {
    const state = createDialogueState();
    state.flags.set('met_npc', true);
    const cond = flagCondition('met_npc');
    expect(evaluateCondition(cond, state)).toBe(true);
  });

  it('should return false for unset flag', () => {
    const state = createDialogueState();
    const cond = flagCondition('met_npc');
    expect(evaluateCondition(cond, state)).toBe(false);
  });

  it('should evaluate a variable condition', () => {
    const state = createDialogueState();
    state.variables.set('level', 5);
    const cond = variableCondition('level', 5);
    expect(evaluateCondition(cond, state)).toBe(true);
  });

  it('should return false when variable mismatch', () => {
    const state = createDialogueState();
    state.variables.set('level', 5);
    const cond = variableCondition('level', 10);
    expect(evaluateCondition(cond, state)).toBe(false);
  });

  it('should evaluate all conditions', () => {
    const state = createDialogueState();
    state.flags.set('a', true);
    state.flags.set('b', true);
    const condA = flagCondition('a');
    const condB = flagCondition('b');
    expect(evaluateAllConditions([condA, condB], state)).toBe(true);
  });

  it('should return false if any condition fails', () => {
    const state = createDialogueState();
    const condA = flagCondition('a');
    const condB = flagCondition('b');
    expect(evaluateAllConditions([condA, condB], state)).toBe(false);
  });

  it('should filter valid conditions', () => {
    const state = createDialogueState();
    state.flags.set('a', true);
    const condA = flagCondition('a');
    const condB = flagCondition('b');
    const valid = filterValidConditions([condA, condB], state);
    expect(valid).toHaveLength(1);
    expect(valid[0]).toBe(condA);
  });
});
