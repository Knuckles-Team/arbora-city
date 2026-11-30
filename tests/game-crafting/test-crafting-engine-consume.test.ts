/**
 * @file test-crafting-engine-consume
 * spec: GAME-CRAFTING-ENGINE-R006
 */
import { describe, it, expect } from 'vitest';
import {
  consumeIngredients,
  hasIngredients,
  reserveIngredients,
  releaseIngredients,
  calculateCost,
} from '../../src/crafting/engine/consume';

describe('consumeIngredients (R006)', () => {
  it('consumes ingredients and returns true when sufficient', () => {
    const recipeIngredients = [
      { id: 'iron_ore', quantity: 3 },
      { id: 'coal', quantity: 2 },
    ];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron_ore', quantity: 10 },
      { id: 'coal', quantity: 5 },
    ];

    const result = consumeIngredients(recipeIngredients, inventory);
    expect(result).toBe(true);
    expect(inventory).toContainEqual({ id: 'iron_ore', quantity: 7 });
    expect(inventory).toContainEqual({ id: 'coal', quantity: 3 });
  });

  it('removes resources with zero remaining quantity', () => {
    const recipeIngredients = [{ id: 'herb', quantity: 2 }];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'herb', quantity: 2 },
    ];

    consumeIngredients(recipeIngredients, inventory);
    expect(inventory).toHaveLength(0);
  });

  it('returns false when a required resource is missing', () => {
    const recipeIngredients = [{ id: 'gem', quantity: 1 }];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 5 },
    ];

    const result = consumeIngredients(recipeIngredients, inventory);
    expect(result).toBe(false);
    expect(inventory).toHaveLength(1);
    expect(inventory[0].quantity).toBe(5);
  });

  it('returns false when insufficient quantity', () => {
    const recipeIngredients = [{ id: 'wood', quantity: 10 }];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'wood', quantity: 3 },
    ];

    const result = consumeIngredients(recipeIngredients, inventory);
    expect(result).toBe(false);
    expect(inventory[0].quantity).toBe(3); // unchanged
  });

  it('handles empty ingredients list', () => {
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 5 },
    ];
    expect(consumeIngredients([], inventory)).toBe(true);
    expect(inventory).toHaveLength(1);
  });

  it('handles empty inventory with no required ingredients', () => {
    expect(consumeIngredients([], [])).toBe(true);
  });
});

describe('hasIngredients (R006)', () => {
  it('returns true when all ingredients are available', () => {
    const ingredients = [
      { id: 'iron', quantity: 2 },
      { id: 'wood', quantity: 1 },
    ];
    const inventory = [
      { id: 'iron', quantity: 5 },
      { id: 'wood', quantity: 3 },
    ];
    expect(hasIngredients(ingredients, inventory)).toBe(true);
  });

  it('returns false when any ingredient is missing', () => {
    const ingredients = [{ id: 'gold', quantity: 1 }];
    const inventory = [{ id: 'iron', quantity: 5 }];
    expect(hasIngredients(ingredients, inventory)).toBe(false);
  });

  it('returns false when any ingredient quantity is insufficient', () => {
    const ingredients = [{ id: 'diamond', quantity: 3 }];
    const inventory = [{ id: 'diamond', quantity: 1 }];
    expect(hasIngredients(ingredients, inventory)).toBe(false);
  });

  it('returns true for empty ingredients', () => {
    expect(hasIngredients([], [{ id: 'iron', quantity: 5 }])).toBe(true);
  });

  it('returns true for empty ingredients and empty inventory', () => {
    expect(hasIngredients([], [])).toBe(true);
  });

  it('handles multiple entries of the same resource', () => {
    const ingredients = [{ id: 'plank', quantity: 5 }];
    const inventory = [
      { id: 'plank', quantity: 2 },
      { id: 'plank', quantity: 4 },
    ];
    expect(hasIngredients(ingredients, inventory)).toBe(true);
  });
});

describe('reserveIngredients', () => {
  it('reserves ingredients by reducing inventory', () => {
    const ingredients = [{ id: 'iron', quantity: 3 }];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 5 },
      { id: 'wood', quantity: 2 },
    ];

    const result = reserveIngredients(ingredients, inventory);
    expect(result).toBe(true);
    expect(inventory).toContainEqual({ id: 'iron', quantity: 2 });
  });

  it('removes resource entries when reservation reduces to zero', () => {
    const ingredients = [{ id: 'herb', quantity: 2 }];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'herb', quantity: 2 },
    ];

    reserveIngredients(ingredients, inventory);
    expect(inventory).toHaveLength(0);
  });

  it('returns false when ingredients are insufficient', () => {
    const ingredients = [{ id: 'gem', quantity: 5 }];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 3 },
    ];

    expect(reserveIngredients(ingredients, inventory)).toBe(false);
  });
});

describe('releaseIngredients', () => {
  it('adds reserved ingredients back to inventory', () => {
    const ingredients = [{ id: 'iron', quantity: 3 }];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 2 },
    ];

    releaseIngredients(ingredients, inventory);
    expect(inventory).toContainEqual({ id: 'iron', quantity: 5 });
  });

  it('creates new inventory entry for unknown resource', () => {
    const ingredients = [{ id: 'rare_ore', quantity: 4 }];
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 2 },
    ];

    releaseIngredients(ingredients, inventory);
    expect(inventory).toHaveLength(2);
    expect(inventory).toContainEqual({ id: 'rare_ore', quantity: 4 });
  });

  it('handles empty ingredients list', () => {
    const inventory: { id: string; quantity: number }[] = [
      { id: 'iron', quantity: 2 },
    ];
    releaseIngredients([], inventory);
    expect(inventory).toHaveLength(1);
  });
});

describe('calculateCost', () => {
  it('calculates total cost using exchange rates', () => {
    const ingredients = [
      { id: 'iron', quantity: 2 },
      { id: 'wood', quantity: 3 },
    ];
    const currency: { id: string; quantity: number }[] = [];
    const exchangeRates = new Map<string, number>([
      ['iron', 10],
      ['wood', 5],
    ]);

    const cost = calculateCost(ingredients, currency, exchangeRates);
    expect(cost).toBe(35); // (2 * 10) + (3 * 5) = 35
  });

  it('uses default rate of 1 for unknown currencies', () => {
    const ingredients = [{ id: 'unknown', quantity: 3 }];
    const exchangeRates = new Map<string, number>();

    const cost = calculateCost(ingredients, [], exchangeRates);
    expect(cost).toBe(3); // 3 * 1
  });

  it('returns zero for empty ingredients', () => {
    const exchangeRates = new Map<string, number>([['iron', 10]]);
    expect(calculateCost([], [], exchangeRates)).toBe(0);
  });

  it('ignores the currency array content', () => {
    // The function only uses ingredients and exchangeRates
    const ingredients = [{ id: 'iron', quantity: 2 }];
    const exchangeRates = new Map<string, number>([['iron', 15]]);

    expect(calculateCost(ingredients, [{ id: 'gold', quantity: 100 }], exchangeRates)).toBe(30);
    expect(calculateCost(ingredients, [], exchangeRates)).toBe(30);
  });
});
