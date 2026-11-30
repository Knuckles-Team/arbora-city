import { describe, it, expect } from 'vitest';
import { createGameState, getInitialState } from '../../src/mechanics';

describe('GAME-MECHANICS-CORE-R001 — Game state creation', () => {
  it('should create a running game state', () => {
    const state = createGameState();
    expect(state.phase).toBe('running');
    expect(state.elapsed).toBe(0);
    expect(state.tickCount).toBe(0);
    expect(state.sessionId).toBeDefined();
  });

  it('should create a fresh state with menu phase', () => {
    const state = getInitialState();
    expect(state.phase).toBe('menu');
    expect(state.elapsed).toBe(0);
    expect(state.tickCount).toBe(0);
    expect(state.sessionId).toBeDefined();
  });
});
