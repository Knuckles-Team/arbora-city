// spec: GAME-CRAFTING-ENGINE-R001
// spec: GAME-CRAFTING-ENGINE-R002
// spec: GAME-CRAFTING-ENGINE-R003
// spec: GAME-CRAFTING-ENGINE-R004
// spec: GAME-CRAFTING-ENGINE-R006
// spec: GAME-CRAFTING-ENGINE-R007
// spec: GAME-CRAFTING-ENGINE-R008

import { describe, it, expect, beforeEach, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
});

async function getStartModule() {
  return await import('../../src/crafting/engine/start');
}

async function getProgressModule() {
  return await import('../../src/crafting/engine/progress');
}

async function getCompleteModule() {
  return await import('../../src/crafting/engine/complete');
}

async function getCancelModule() {
  return await import('../../src/crafting/engine/cancel');
}

async function getConsumeModule() {
  return await import('../../src/crafting/engine/consume');
}

async function getStationModule() {
  return await import('../../src/crafting/engine/station');
}

async function getAccelerateModule() {
  return await import('../../src/crafting/engine/accelerate');
}

async function getBatchModule() {
  return await import('../../src/crafting/engine/batch');
}

// ---------------------------------------------------------------------------
// R001 — startCraft
// ---------------------------------------------------------------------------
describe('startCraft — GAME-CRAFTING-ENGINE-R001', () => {
  it('creates a craft session and returns an id', async () => {
    const { startCraft } = await getStartModule();
    const id = startCraft('wooden_sword', 'player-1', 1, 1_000_000);
    expect(id).toBeDefined();
    expect(typeof id).toBe('string');
  });

  it('records elapsed time at zero on start', async () => {
    const { startCraft, getCraftSession } = await getStartModule();
    startCraft('wooden_sword', 'player-1', 1, 1_000_000);
    const session = getCraftSession('craft-1');
    expect(session).not.toBeNull();
    expect(session!.elapsed).toBe(0);
  });

  it('rejects quantity below 1', async () => {
    const { startCraft } = await getStartModule();
    expect(startCraft('wooden_sword', 'player-1', 0, 1_000_000)).toBeNull();
    expect(startCraft('wooden_sword', 'player-1', -1, 1_000_000)).toBeNull();
  });

  it('rejects quantity above 100', async () => {
    const { startCraft } = await getStartModule();
    expect(startCraft('wooden_sword', 'player-1', 101, 1_000_000)).toBeNull();
  });

  it('supports batch quantity up to 100', async () => {
    const { startCraft, getCraftSession } = await getStartModule();
    startCraft('wooden_sword', 'player-1', 100, 1_000_000);
    const session = getCraftSession('craft-1');
    expect(session!.quantity).toBe(100);
  });
});

// ---------------------------------------------------------------------------
// R002 — advanceProgress / getProgress
// ---------------------------------------------------------------------------
describe('progress — GAME-CRAFTING-ENGINE-R002', () => {
  it('advances progress fraction over time', async () => {
    const { registerSession, advanceProgress, getProgress } = await getProgressModule();
    const session = {
      recipeId: 'wooden_sword',
      playerId: 'p1',
      startTime: 1_000_000,
      duration: 10,
      elapsed: 0,
      completed: false,
      cancelled: false,
      quantity: 1,
      result: null,
    } as any;
    registerSession(session);

    const p1 = advanceProgress('wooden_sword', 'p1', 3);
    expect(p1).toBeCloseTo(0.3, 5);

    const p2 = getProgress('wooden_sword', 'p1');
    expect(p2).toBeCloseTo(0.3, 5);
  });

  it('marks completed when progress reaches 100%', async () => {
    const { registerSession, advanceProgress, isComplete } = await getProgressModule();
    const session = {
      recipeId: 'a', playerId: 'p1', startTime: 0, duration: 5,
      elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null,
    } as any;
    registerSession(session);
    advanceProgress('a', 'p1', 5);
    expect(isComplete('a', 'p1')).toBe(true);
  });

  it('returns null for non-existent craft', async () => {
    const { advanceProgress, getProgress } = await getProgressModule();
    expect(advanceProgress('nope', 'p1', 1)).toBeNull();
    expect(getProgress('nope', 'p1')).toBeNull();
  });

  it('getRemainingTime returns correct seconds', async () => {
    const { registerSession, getRemainingTime, advanceProgress } = await getProgressModule();
    const session = {
      recipeId: 'a', playerId: 'p1', startTime: 0, duration: 30,
      elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null,
    } as any;
    registerSession(session);
    advanceProgress('a', 'p1', 10);
    expect(getRemainingTime('a', 'p1')).toBeCloseTo(20);
  });

  it('resetPlayerSessions clears all player sessions', async () => {
    const { registerSession, resetPlayerSessions, isInProgress } = await getProgressModule();
    const s1 = { recipeId: 'a', playerId: 'p1', startTime: 0, duration: 5, elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null } as any;
    const s2 = { recipeId: 'b', playerId: 'p1', startTime: 0, duration: 5, elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null } as any;
    registerSession(s1);
    registerSession(s2);
    expect(isInProgress('a', 'p1')).toBe(true);
    expect(isInProgress('b', 'p1')).toBe(true);
    resetPlayerSessions('p1');
    expect(isInProgress('a', 'p1')).toBe(false);
    expect(isInProgress('b', 'p1')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// R003 — completeCraft
// ---------------------------------------------------------------------------
describe('completeCraft — GAME-CRAFTING-ENGINE-R003', () => {
  it('returns null when no session', async () => {
    const { completeCraft } = await getCompleteModule();
    const result = await Promise.resolve(completeCraft('nope', 'p1', []));
    expect(result).toBeNull();
  });

  it('generates output items for a completed craft', async () => {
    const { registerRecipe, registerSession, completeCraft } = await getCompleteModule();
    registerRecipe({
      id: 'wooden_sword', name: 'Wooden Sword', category: 'combat',
      ingredients: [{ id: 'wood', quantity: 2 }],
      output: { id: 'wooden_sword', name: 'Wooden Sword', quantity: 1, metadata: {} },
      craftTime: 5, requiresStation: false, isDiscovered: true, unlocks: [],
    } as any);
    const session = {
      recipeId: 'wooden_sword', playerId: 'p1', startTime: 0, duration: 5,
      elapsed: 5, completed: true, cancelled: false, quantity: 2, result: null,
    } as any;
    registerSession(session);
    // Provide ingredients: 2 per craft * quantity 2 = 4 wood
    const inventory: Array<{ id: string; quantity: number }> = [
      { id: 'wood', quantity: 4 },
    ];

    const items = await Promise.resolve(completeCraft('wooden_sword', 'p1', inventory));
    expect(items).toHaveLength(2);
    expect(items![0].name).toBe('Wooden Sword');
  });

  it('returns null for incomplete session', async () => {
    const { registerSession, completeCraft } = await getCompleteModule();
    const session = {
      recipeId: 'a', playerId: 'p1', startTime: 0, duration: 5,
      elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null,
    } as any;
    registerSession(session);
    const result = await Promise.resolve(completeCraft('a', 'p1', []));
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// R004 — cancelCraft
// ---------------------------------------------------------------------------
describe('cancelCraft — GAME-CRAFTING-ENGINE-R004', () => {
  it('cancels a craft session', async () => {
    const { registerSession, cancelCraft, isCancelled } = await getCancelModule();
    const session = {
      recipeId: 'wooden_sword', playerId: 'p1', startTime: 0, duration: 5,
      elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null,
    } as any;
    registerSession(session);
    expect(cancelCraft('wooden_sword', 'p1')).toBe(true);
    expect(isCancelled('wooden_sword', 'p1')).toBe(true);
  });

  it('prevents double cancel', async () => {
    const { registerSession, cancelCraft } = await getCancelModule();
    const session = {
      recipeId: 'a', playerId: 'p1', startTime: 0, duration: 5,
      elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null,
    } as any;
    registerSession(session);
    cancelCraft('a', 'p1');
    expect(cancelCraft('a', 'p1')).toBe(false);
  });

  it('rejects wrong player', async () => {
    const { registerSession, cancelCraft } = await getCancelModule();
    const session = {
      recipeId: 'a', playerId: 'p1', startTime: 0, duration: 5,
      elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null,
    } as any;
    registerSession(session);
    expect(cancelCraft('a', 'p2')).toBe(false);
  });

  it('getPlayerCancelledSessions returns cancelled sessions', async () => {
    const { registerSession, cancelCraft, getPlayerCancelledSessions } = await getCancelModule();
    const s1 = { recipeId: 'a', playerId: 'p1', startTime: 0, duration: 5, elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null } as any;
    const s2 = { recipeId: 'b', playerId: 'p1', startTime: 0, duration: 5, elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null } as any;
    registerSession(s1);
    registerSession(s2);
    cancelCraft('a', 'p1');
    cancelCraft('b', 'p1');
    const cancelled = getPlayerCancelledSessions('p1');
    expect(cancelled).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// R005 — batchCraft
// ---------------------------------------------------------------------------
describe('batchCraft — GAME-CRAFTING-ENGINE-R005', () => {
  it('succeeds for valid batch count', async () => {
    const { batchCraft } = await getBatchModule();
    const result = batchCraft('wooden_sword', 3, 1_000_000);
    expect(result.success).toBe(true);
    expect(result.count).toBe(3);
    expect(result.batchId).toContain('wooden_sword');
  });

  it('rejects count below 1', async () => {
    const { batchCraft } = await getBatchModule();
    expect(batchCraft('a', 0, 1_000_000).success).toBe(false);
  });

  it('rejects count above default max batch of 10', async () => {
    const { batchCraft } = await getBatchModule();
    expect(batchCraft('a', 11, 1_000_000).success).toBe(false);
  });

  it('respects custom batch limit', async () => {
    const { setBatchLimit, batchCraft, getBatchLimit } = await getBatchModule();
    setBatchLimit('a', 5);
    expect(getBatchLimit('a')).toBe(5);
    expect(batchCraft('a', 3, 1_000_000).success).toBe(true);
    expect(batchCraft('a', 3, 1_000_000).success).toBe(false); // total 6 > 5
  });

  it('resetBatchCount resets counter', async () => {
    const { setBatchLimit, batchCraft, resetBatchCount, getBatchCount } = await getBatchModule();
    setBatchLimit('a', 10);
    batchCraft('a', 5, 1_000_000);
    expect(getBatchCount('a')).toBe(5);
    resetBatchCount('a');
    expect(getBatchCount('a')).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// R006 — consumeIngredients / hasIngredients
// ---------------------------------------------------------------------------
describe('consumeIngredients — GAME-CRAFTING-ENGINE-R006', () => {
  it('consumes ingredients successfully', async () => {
    const { consumeIngredients, hasIngredients } = await getConsumeModule();
    const inv: Array<{ id: string; quantity: number }> = [
      { id: 'wood', quantity: 10 },
      { id: 'stone', quantity: 5 },
    ];
    const required = [{ id: 'wood', quantity: 2 }, { id: 'stone', quantity: 3 }];
    expect(hasIngredients(required, inv)).toBe(true);
    expect(consumeIngredients(required, inv)).toBe(true);
    expect(inv[0].quantity).toBe(8);
    expect(inv[1].quantity).toBe(2);
  });

  it('removes zero-quantity items', async () => {
    const { consumeIngredients } = await getConsumeModule();
    const inv: Array<{ id: string; quantity: number }> = [
      { id: 'wood', quantity: 2 },
      { id: 'stone', quantity: 5 },
    ];
    consumeIngredients([{ id: 'wood', quantity: 2 }], inv);
    expect(inv.find(i => i.id === 'wood')).toBeUndefined();
    expect(inv).toHaveLength(1);
  });

  it('rejects missing ingredients', async () => {
    const { consumeIngredients, hasIngredients } = await getConsumeModule();
    const inv: Array<{ id: string; quantity: number }> = [
      { id: 'wood', quantity: 1 },
    ];
    const required = [{ id: 'wood', quantity: 2 }];
    expect(hasIngredients(required, inv)).toBe(false);
    expect(consumeIngredients(required, inv)).toBe(false);
  });

  it('reserve / release ingredients', async () => {
    const { reserveIngredients, releaseIngredients, hasIngredients } = await getConsumeModule();
    const inv: Array<{ id: string; quantity: number }> = [
      { id: 'wood', quantity: 10 },
    ];
    expect(reserveIngredients([{ id: 'wood', quantity: 3 }], inv)).toBe(true);
    expect(inv[0].quantity).toBe(7);
    releaseIngredients([{ id: 'wood', quantity: 3 }], inv);
    expect(inv[0].quantity).toBe(10);
  });

  it('calculateCost computes correct total', async () => {
    const { calculateCost } = await getConsumeModule();
    const rates = new Map<string, number>([
      ['wood', 10],
      ['stone', 20],
    ]);
    const cost = calculateCost(
      [{ id: 'wood', quantity: 2 }, { id: 'stone', quantity: 1 }],
      [], rates);
    expect(cost).toBe(40);
  });
});

// ---------------------------------------------------------------------------
// R007 — station
// ---------------------------------------------------------------------------
describe('station — GAME-CRAFTING-ENGINE-R007', () => {
  it('can craft at valid station', async () => {
    const { registerStation, canCraftAtStation, getStation } = await getStationModule();
    registerStation({
      id: 'forge', position: { x: 0, y: 0, z: 0 },
      recipeIds: ['sword'], isBroken: false, level: 1,
    } as any);
    expect(canCraftAtStation('forge', 'sword')).toBe(true);
    expect(getStation('forge')).not.toBeNull();
  });

  it('rejects crafting at broken station', async () => {
    const { registerStation, setStationBroken, canCraftAtStation } = await getStationModule();
    registerStation({
      id: 'forge', position: { x: 0, y: 0, z: 0 },
      recipeIds: ['sword'], isBroken: false, level: 1,
    } as any);
    setStationBroken('forge', true);
    expect(canCraftAtStation('forge', 'sword')).toBe(false);
  });

  it('rejects non-matching recipe at station', async () => {
    const { registerStation, canCraftAtStation } = await getStationModule();
    registerStation({
      id: 'forge', position: { x: 0, y: 0, z: 0 },
      recipeIds: ['sword'], isBroken: false, level: 1,
    } as any);
    expect(canCraftAtStation('forge', 'bow')).toBe(false);
  });

  it('all recipes available when station has no restrictions', async () => {
    const { registerStation, canCraftAtStation } = await getStationModule();
    registerStation({
      id: 'basic', position: { x: 0, y: 0, z: 0 },
      recipeIds: [], isBroken: false, level: 1,
    } as any);
    expect(canCraftAtStation('basic', 'any_recipe')).toBe(true);
  });

  it('isPlayerNearStation calculates distance correctly', async () => {
    const { registerStation, isPlayerNearStation, getStation } = await getStationModule();
    registerStation({
      id: 'forge', position: { x: 0, y: 0, z: 0 },
      recipeIds: [], isBroken: false, level: 1,
    } as any);
    const station = getStation('forge')!;
    expect(isPlayerNearStation(station, { x: 3, y: 4, z: 0 }, 5)).toBe(true); // dist = 5
    expect(isPlayerNearStation(station, { x: 6, y: 0, z: 0 }, 5)).toBe(false);
  });

  it('getAllStations returns all registered stations', async () => {
    const { registerStation, getAllStations, removeStation } = await getStationModule();
    registerStation({ id: 'a', position: { x: 0, y: 0, z: 0 }, recipeIds: [], isBroken: false, level: 1 } as any);
    registerStation({ id: 'b', position: { x: 1, y: 1, z: 1 }, recipeIds: [], isBroken: false, level: 1 } as any);
    expect(getAllStations()).toHaveLength(2);
    removeStation('a');
    expect(getAllStations()).toHaveLength(1);
  });

  it('setStationBroken returns false for unknown station', async () => {
    const { setStationBroken } = await getStationModule();
    expect(setStationBroken('nope', true)).toBe(false);
  });

  it('isStationUsable returns false for broken station', async () => {
    const { registerStation, setStationBroken, isStationUsable } = await getStationModule();
    registerStation({ id: 's', position: { x: 0, y: 0, z: 0 }, recipeIds: [], isBroken: false, level: 1 } as any);
    setStationBroken('s', true);
    expect(isStationUsable('s')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// R008 — accelerateCraft
// ---------------------------------------------------------------------------
describe('accelerateCraft — GAME-CRAFTING-ENGINE-R008', () => {
  it('reduces remaining craft time', async () => {
    const { registerSession, accelerateCraft, getAcceleratedTime } = await getAccelerateModule();
    const session = {
      recipeId: 'a', playerId: 'p1', startTime: 0, duration: 10,
      elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null,
    } as any;
    registerSession(session);
    expect(accelerateCraft('a', 3)).toBe(true);
    expect(getAcceleratedTime('a')).toBeCloseTo(7);
  });

  it('auto-completes when acceleration finishes the craft', async () => {
    const { registerSession, accelerateCraft, isAccelerated, getAccelerationMultiplier, getAcceleratedTime } = await getAccelerateModule();
    const session = {
      recipeId: 'a', playerId: 'p1', startTime: 0, duration: 5,
      elapsed: 2, completed: false, cancelled: false, quantity: 1, result: null,
    } as any;
    registerSession(session);
    // Accelerate by 10 seconds: elapsed goes from 2 to min(5, 2+10) = 5
    // Since elapsed (5) >= duration (5), session auto-completes
    expect(accelerateCraft('a', 10)).toBe(true);
    // isAccelerated returns false because elapsed == duration (auto-completed)
    expect(isAccelerated('a')).toBe(false);
    // getAcceleratedTime returns 0 for a completed craft
    expect(getAcceleratedTime('a')).toBe(0);
    const mult = getAccelerationMultiplier('a');
    expect(mult).toBe(1);
  });

  it('rejects acceleration on completed craft', async () => {
    const { registerSession, accelerateCraft } = await getAccelerateModule();
    const session = {
      recipeId: 'a', playerId: 'p1', startTime: 0, duration: 5,
      elapsed: 5, completed: true, cancelled: false, quantity: 1, result: null,
    } as any;
    registerSession(session);
    expect(accelerateCraft('a', 5)).toBe(false);
  });

  it('rejects negative acceleration', async () => {
    const { registerSession, accelerateCraft } = await getAccelerateModule();
    const session = {
      recipeId: 'a', playerId: 'p1', startTime: 0, duration: 5,
      elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null,
    } as any;
    registerSession(session);
    expect(accelerateCraft('a', -5)).toBe(false);
    expect(accelerateCraft('a', 0)).toBe(false);
  });

  it('applyAccelerations sums multiple accelerations', async () => {
    const { registerSession, applyAccelerations, getAcceleratedTime } = await getAccelerateModule();
    const session = {
      recipeId: 'a', playerId: 'p1', startTime: 0, duration: 10,
      elapsed: 0, completed: false, cancelled: false, quantity: 1, result: null,
    } as any;
    registerSession(session);
    expect(applyAccelerations('a', [2, 3, 4])).toBe(true);
    expect(getAcceleratedTime('a')).toBeCloseTo(1);
  });

  it('getAcceleratedTime returns null for unknown recipe', async () => {
    const { getAcceleratedTime } = await getAccelerateModule();
    expect(getAcceleratedTime('nope')).toBeNull();
  });
});
