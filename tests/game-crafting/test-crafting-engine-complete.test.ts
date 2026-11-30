/**
 * @file test-crafting-engine-complete
 * spec: GAME-CRAFTING-ENGINE-R003
 */
import { describe, it, expect, vi } from 'vitest';
import {
  registerRecipe,
  registerSession,
  completeCraft,
  getRecipeOutput,
  recipeExists,
  getAllRecipeIds,
} from '../../src/crafting/engine/complete';
import type { Recipe } from '../../src/crafting/types';

// Reset module state between tests.
beforeEach(() => {
  vi.resetModules();
});

// Unique suffixes to avoid cross-test collisions in the complete module's internal maps
let suffix = 0;
function uid(): string {
  return `-uc-${++suffix}`;
}

function makeRecipe(id: string, name: string): Recipe {
  return {
    id,
    name,
    category: 'tools',
    ingredients: [
      { id: 'iron', quantity: 2 },
      { id: 'wood', quantity: 1 },
    ],
    output: { id: `${id}_item`, name, quantity: 1, metadata: {} },
    craftTime: 10,
    requiresStation: false,
    isDiscovered: true,
    unlocks: [],
  };
}

function makeSession(recipeId: string, playerId: string, completed: boolean, quantity = 1) {
  return {
    recipeId,
    playerId,
    startTime: 0,
    duration: 10,
    elapsed: completed ? 10 : 0,
    completed,
    cancelled: false,
    quantity,
    result: null,
  };
}

describe('registerRecipe and recipeExists', () => {
  it('registers a recipe', () => {
    const id = 'iron_sword' + uid();
    registerRecipe(makeRecipe(id, 'Iron Sword' + uid()));
    expect(recipeExists(id)).toBe(true);
  });

  it('returns false for non-existent recipe', () => {
    expect(recipeExists('ghost_recipe' + uid())).toBe(false);
  });

  it('stores recipe output', () => {
    const id = 'bow' + uid();
    const name = 'Elven Bow' + uid();
    registerRecipe(makeRecipe(id, name));
    const output = getRecipeOutput(id);
    expect(output).not.toBeNull();
    expect(output!.name).toBe(name);
  });
});

describe('completeCraft (R003)', () => {
  it('completes a craft and returns output items', () => {
    const name = 'Iron Pickaxe' + uid();
    const rid = 'iron_pickaxe' + uid();
    registerRecipe(makeRecipe(rid, name));
    registerSession(makeSession(rid, 'p1', true));

    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 5 },
      { id: 'wood', quantity: 3 },
    ];

    const result = completeCraft(rid, 'p1', inventory);
    expect(result).not.toBeNull();
    expect(result!.length).toBe(1);
    expect(result![0].name).toBe(name);
    expect(result![0].metadata.craftedBy).toBe('p1');
    expect(result![0].metadata.recipeId).toBe(rid);
  });

  it('consuming ingredients reduces inventory', () => {
    const rid = 'wood_shield' + uid();
    registerRecipe(makeRecipe(rid, 'Wood Shield' + uid()));
    registerSession(makeSession(rid, 'p1', true));

    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 2 },
      { id: 'wood', quantity: 1 },
    ];

    completeCraft(rid, 'p1', inventory);
    // Ingredients should be consumed
    expect(inventory).toHaveLength(0);
  });

  it('returns null for non-completed craft', () => {
    const rid = 'potion' + uid();
    registerRecipe(makeRecipe(rid, 'Health Potion' + uid()));
    registerSession(makeSession(rid, 'p1', false));

    const result = completeCraft(rid, 'p1', []);
    expect(result).toBeNull();
  });

  it('returns null for non-existent recipe', () => {
    const rid = 'ghost' + uid();
    registerSession(makeSession(rid, 'p1', true));
    expect(completeCraft(rid, 'p1', [])).toBeNull();
  });

  it('returns null when ingredients are missing', () => {
    const rid = 'gem_ring' + uid();
    registerRecipe(makeRecipe(rid, 'Gem Ring' + uid()));
    registerSession(makeSession(rid, 'p1', true));

    // Inventory doesn't have iron
    const inventory: { id: string; quantity: number }[] = [];
    const result = completeCraft(rid, 'p1', inventory);
    expect(result).toBeNull();
  });
});

describe('getRecipeOutput', () => {
  it('returns the recipe output', () => {
    const rid = 'steel_axe' + uid();
    const name = 'Steel Axe' + uid();
    registerRecipe(makeRecipe(rid, name));
    const output = getRecipeOutput(rid);

    expect(output).not.toBeNull();
    expect(output!.name).toBe(name);
  });

  it('returns null for non-existent recipe', () => {
    expect(getRecipeOutput('ghost' + uid())).toBeNull();
  });

  it('returns a copy (modifying result does not affect internal state)', () => {
    const rid = 'hammer' + uid();
    registerRecipe(makeRecipe(rid, 'Hammer' + uid()));
    const output = getRecipeOutput(rid)!;

    output.name = 'Modified Hammer';
    const freshOutput = getRecipeOutput(rid)!;
    expect(freshOutput.name).not.toBe('Modified Hammer');
  });
});

describe('getAllRecipeIds', () => {
  it('returns all registered recipe IDs', () => {
    const rid1 = 'sword' + uid();
    const rid2 = 'bow' + uid();
    registerRecipe(makeRecipe(rid1, 'Sword'));
    registerRecipe(makeRecipe(rid2, 'Bow'));

    const ids = getAllRecipeIds();
    expect(ids).toContain(rid1);
    expect(ids).toContain(rid2);
  });

  it('returns an array', () => {
    const ids = getAllRecipeIds();
    expect(Array.isArray(ids)).toBe(true);
  });
});
