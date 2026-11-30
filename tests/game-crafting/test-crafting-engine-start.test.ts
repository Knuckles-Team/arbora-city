/**
 * @file test-crafting-engine-start
 * spec: GAME-CRAFTING-ENGINE-R001, GAME-CRAFTING-ENGINE-R004, GAME-CRAFTING-ENGINE-R006
 */
import { describe, it, expect } from 'vitest';
import {
  startCraft,
  hasIngredients,
  consumeIngredients,
  cancelCraft,
  getCraftSession,
  getPlayerCraftSessions,
  removeSession,
  getActiveSessionCount,
} from '../../src/crafting/engine/start';

// Collect all session IDs created in this file for cleanup
const createdIds: string[] = [];

function cleanup(): void {
  for (const id of createdIds) {
    removeSession(id);
  }
  createdIds.length = 0;
}

function startTracking(recipeId: string, playerId: string, quantity = 1, now = 1_000_000): string {
  const id = startCraft(recipeId, playerId, quantity, now);
  if (id) createdIds.push(id);
  return id!;
}

describe('startCraft (R001)', () => {
  it('returns a non-null session ID for valid input', () => {
    const id = startTracking('iron_sword', 'player-1', 1, 1_000_000);
    expect(id).toMatch(/^craft-\d+$/);
    cleanup();
  });

  it('returns null for quantity below 1', () => {
    expect(startCraft('iron_sword', 'player-1', 0, 1_000_000)).toBeNull();
    expect(startCraft('iron_sword', 'player-1', -1, 1_000_000)).toBeNull();
  });

  it('returns null for quantity above 100', () => {
    expect(startCraft('iron_sword', 'player-1', 101, 1_000_000)).toBeNull();
    expect(startCraft('iron_sword', 'player-1', 999, 1_000_000)).toBeNull();
  });

  it('creates a session with correct properties', () => {
    const now = 5_000_000;
    const id = startTracking('bow', 'player-42', 3, now);
    const session = getCraftSession(id);
    expect(session).not.toBeNull();
    expect(session!.recipeId).toBe('bow');
    expect(session!.playerId).toBe('player-42');
    expect(session!.quantity).toBe(3);
    expect(session!.startTime).toBe(now);
    expect(session!.elapsed).toBe(0);
    expect(session!.completed).toBe(false);
    expect(session!.cancelled).toBe(false);
    expect(session!.result).toBeNull();
    cleanup();
  });

  it('uses default duration of 5 seconds', () => {
    const id = startTracking('pickaxe', 'p1', 1, 0);
    expect(getCraftSession(id)!.duration).toBe(5);
    cleanup();
  });

  it('generates unique session IDs', () => {
    const id1 = startTracking('sword', 'p1', 1, 0);
    const id2 = startTracking('sword', 'p1', 1, 0);
    expect(id1).not.toBe(id2);
    cleanup();
  });
});

describe('hasIngredients (R006)', () => {
  it('returns true when player has enough resources', () => {
    const recipeIngredients = [
      { id: 'iron', quantity: 2 },
      { id: 'wood', quantity: 1 },
    ];
    const inventory = [
      { id: 'iron', quantity: 5 },
      { id: 'wood', quantity: 3 },
    ];
    expect(hasIngredients(recipeIngredients, inventory)).toBe(true);
  });

  it('returns false when player lacks a resource', () => {
    const recipeIngredients = [{ id: 'diamond', quantity: 1 }];
    const inventory = [{ id: 'iron', quantity: 5 }];
    expect(hasIngredients(recipeIngredients, inventory)).toBe(false);
  });

  it('returns false when player has insufficient quantity', () => {
    const recipeIngredients = [{ id: 'iron', quantity: 10 }];
    const inventory = [{ id: 'iron', quantity: 3 }];
    expect(hasIngredients(recipeIngredients, inventory)).toBe(false);
  });

  it('handles zero-quantity requirement', () => {
    const recipeIngredients = [{ id: 'iron', quantity: 0 }];
    const inventory: { id: string; quantity: number }[] = [];
    expect(hasIngredients(recipeIngredients, inventory)).toBe(true);
  });

  it('sums multiple resource entries of the same type', () => {
    const recipeIngredients = [{ id: 'wood', quantity: 5 }];
    const inventory = [
      { id: 'wood', quantity: 3 },
      { id: 'wood', quantity: 4 },
    ];
    expect(hasIngredients(recipeIngredients, inventory)).toBe(true);
  });

  it('returns true with empty recipe but empty inventory', () => {
    expect(hasIngredients([], [])).toBe(true);
  });
});

describe('consumeIngredients (R006)', () => {
  it('consumes ingredients and returns true when sufficient', () => {
    const recipeIngredients = [
      { id: 'iron', quantity: 2 },
      { id: 'wood', quantity: 1 },
    ];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 5 },
      { id: 'wood', quantity: 3 },
    ];

    const result = consumeIngredients(recipeIngredients, inventory);
    expect(result).toBe(true);
    expect(inventory).toContainEqual({ id: 'iron', quantity: 3 });
    expect(inventory).toContainEqual({ id: 'wood', quantity: 2 });
  });

  it('removes resource entries when quantity reaches zero', () => {
    const recipeIngredients = [{ id: 'iron', quantity: 2 }];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 2 },
    ];

    consumeIngredients(recipeIngredients, inventory);
    expect(inventory).toHaveLength(0);
  });

  it('returns false and does not mutate when ingredients are insufficient', () => {
    const recipeIngredients = [{ id: 'iron', quantity: 10 }];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 3 },
    ];

    const result = consumeIngredients(recipeIngredients, inventory);
    expect(result).toBe(false);
    expect(inventory[0].quantity).toBe(3);
  });

  it('handles empty ingredients list', () => {
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 5 },
    ];
    expect(consumeIngredients([], inventory)).toBe(true);
    expect(inventory).toHaveLength(1);
  });
});

describe('cancelCraft (R004)', () => {
  it('cancels an active craft session', () => {
    const id = startTracking('sword', 'player-1', 1, 1_000);
    expect(cancelCraft(id)).toBe(true);
    cleanup();
  });

  it('returns false for non-existent session', () => {
    expect(cancelCraft('craft-999999')).toBe(false);
  });

  it('returns false for already-completed session', () => {
    const id = startTracking('pickaxe', 'player-1', 1, 1_000);
    const session = getCraftSession(id);
    if (session) {
      session.completed = true;
    }
    expect(cancelCraft(id)).toBe(false);
    cleanup();
  });

  it('deletes the session from internal store', () => {
    const id = startTracking('bow', 'player-1', 1, 1_000);
    cancelCraft(id);
    expect(getCraftSession(id)).toBeNull();
  });
});

describe('getCraftSession', () => {
  it('returns the session for a known ID', () => {
    const id = startTracking('staff', 'wizard', 1, 42);
    const session = getCraftSession(id);
    expect(session).not.toBeNull();
    expect(session!.recipeId).toBe('staff');
    cleanup();
  });

  it('returns null for unknown ID', () => {
    expect(getCraftSession('non-existent')).toBeNull();
  });
});

describe('getPlayerCraftSessions', () => {
  it('returns active sessions for a player', () => {
    const id1 = startTracking('sword', 'hero', 1, 0);
    const id2 = startTracking('shield', 'hero', 2, 0);
    startTracking('potion', 'other', 1, 0);

    const sessions = getPlayerCraftSessions('hero');
    // Check that we have sessions matching our player
    const heroSessions = sessions.filter((s) => s.playerId === 'hero' && !s.completed && !s.cancelled);
    expect(heroSessions.length).toBeGreaterThanOrEqual(2);
    const recipeIds = heroSessions.map((s) => s.recipeId);
    expect(recipeIds).toContain('sword');
    expect(recipeIds).toContain('shield');
    cleanup();
  });

  it('excludes sessions for other players', () => {
    startTracking('sword', 'hero', 1, 0);
    startTracking('axe', 'villain', 1, 0);

    const sessions = getPlayerCraftSessions('hero');
    for (const s of sessions) {
      expect(s.playerId).toBe('hero');
    }
    cleanup();
  });

  it('excludes completed or cancelled sessions', () => {
    const id = startTracking('mystery', 'p1', 1, 0);
    const session = getCraftSession(id);
    if (session) session.completed = true;
    cancelCraft(id);

    const sessions = getPlayerCraftSessions('p1');
    for (const s of sessions) {
      expect(s.completed).toBe(false);
      expect(s.cancelled).toBe(false);
    }
    cleanup();
  });
});

describe('getActiveSessionCount', () => {
  it('returns a non-negative count', () => {
    expect(getActiveSessionCount()).toBeGreaterThanOrEqual(0);
  });
});

describe('removeSession', () => {
  it('removes an existing session and returns true', () => {
    const id = startTracking('test', 'p1', 1, 0);
    expect(removeSession(id)).toBe(true);
  });

  it('returns false for non-existent session', () => {
    expect(removeSession('craft-999999')).toBe(false);
  });
});
