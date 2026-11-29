// GAME-CRAFTING-ENGINE-R001
// GAME-CRAFTING-RECIPES-R001
// Shared type definitions for the crafting system.

/** Unique identifier for a recipe. */
export type RecipeId = string;

/** Unique identifier for a category. */
export type CategoryId = string;

/** Unique identifier for an effect. */
export type EffectId = string;

/** Unique identifier for a special recipe. */
export type SpecialRecipeId = string;

/** A resource that can be consumed. */
export interface Resource {
  id: string;
  quantity: number;
}

/** An item produced by crafting. */
export interface CraftedItem {
  id: string;
  name: string;
  quantity: number;
  metadata: Record<string, unknown>;
}

/** A recipe category for organizing recipes. */
export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  color: string;
  sortOrder: number;
}

/** A recipe definition with ingredients and output. */
export interface Recipe {
  id: RecipeId;
  name: string;
  category: CategoryId;
  ingredients: Resource[];
  output: CraftedItem;
  craftTime: number; // seconds
  requiresStation: boolean;
  isDiscovered: boolean;
  unlocks: RecipeId[]; // recipes unlocked by crafting
}

/** A special recipe with additional constraints. */
export interface SpecialRecipe extends Recipe {
  isSpecial: true;
  discoveryConditions: string[];
  unique: boolean; // can only be crafted once
  levelRequirement?: number;
  questRequirement?: string;
}

/** An effect applied to a player by a crafted item. */
export interface EffectDefinition {
  id: EffectId;
  name: string;
  type: EffectType;
  value: number;
  duration: number; // seconds, 0 = permanent
  stacking: StackingRule;
  icon: string;
  description: string;
}

/** How an effect behaves when multiple instances exist. */
export type StackingRule = 'none' | 'stack' | 'refresh';

/** Effect type enum. */
export type EffectType =
  | 'health'
  | 'stamina'
  | 'speed'
  | 'damage'
  | 'armor'
  | 'visibility'
  | 'nightVision';

/** Active effect instance on a player. */
export interface ActiveEffect {
  effectId: EffectId;
  instanceId: string;
  value: number;
  remainingTime: number;
  appliedAt: number;
}

/** State of an in-progress craft. */
export interface CraftSession {
  recipeId: RecipeId;
  playerId: string;
  startTime: number;
  duration: number; // seconds
  elapsed: number; // seconds elapsed
  completed: boolean;
  cancelled: boolean;
  quantity: number; // how many to craft
  result: CraftedItem[] | null;
}

/** A crafting station. */
export interface CraftingStation {
  id: string;
  position: { x: number; y: number; z: number };
  recipeIds: RecipeId[];
  isBroken: boolean;
  level: number;
}

/** Error result for crafting operations. */
export interface CraftError {
  code: string;
  message: string;
}
