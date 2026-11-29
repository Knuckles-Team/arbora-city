// GAME-DIALOGUE-TREES-R008 — Test: Trigger actions
// T-1008: Actions triggered

import { describe, it, expect } from 'vitest';
import { executeAction, executeActions, executeNodeActions } from '../../../src/game/dialogue/dialogue/actions.js';
import { createDialogueState } from '../../../src/game/dialogue/dialogue/start.js';

describe('GAME-DIALOGUE-TREES-R008 — Trigger actions', () => {
  it('should set a flag', () => {
    const state = createDialogueState();
    const result = executeAction({ type: 'setFlag', target: 'helped_npc' }, state);
    expect(result.success).toBe(true);
    expect(state.flags.get('helped_npc')).toBe(true);
  });

  it('should set a variable', () => {
    const state = createDialogueState();
    const result = executeAction(
      { type: 'setVariable', target: 'gold', params: { value: 100 } },
      state,
    );
    expect(result.success).toBe(true);
    expect(state.variables.get('gold')).toBe(100);
  });

  it('should fail on setFlag without target', () => {
    const state = createDialogueState();
    const result = executeAction({ type: 'setFlag' } as any, state);
    expect(result.success).toBe(false);
  });

  it('should execute multiple actions', () => {
    const state = createDialogueState();
    const results = executeActions(
      [
        { type: 'setFlag', target: 'a' },
        { type: 'setFlag', target: 'b' },
      ],
      state,
    );
    expect(results).toHaveLength(2);
    expect(results.every((r) => r.success)).toBe(true);
    expect(state.flags.get('a')).toBe(true);
    expect(state.flags.get('b')).toBe(true);
  });

  it('should return empty array when no actions', () => {
    const state = createDialogueState();
    const results = executeNodeActions(undefined, state);
    expect(results).toHaveLength(0);
  });

  it('should handle triggerEvent action', () => {
    const state = createDialogueState();
    const result = executeAction(
      { type: 'triggerEvent', target: 'quest_update', params: { questId: 'q1' } },
      state,
    );
    expect(result.success).toBe(true);
  });
});
