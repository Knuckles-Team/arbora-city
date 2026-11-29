// GAME-ANIMATIONS-CORE-R005 — Layer animations on top of another

import { getAnimationState, setAnimationState, AnimationState } from './state.js';

/** Animation layer on top of a base animation. */
export interface AnimLayer {
  /** Layer name for identification. */
  name: string;
  /** Animation to play on this layer. */
  animation: string;
  /** Blend weight (0 = off, 1 = fully active). */
  weight: number;
  /** Whether this layer loops. */
  loop: boolean;
  /** Whether this layer is active. */
  active: boolean;
}

const layerRegistry = new Map<string, Map<string, AnimLayer>>();

/**
 * Add a layer to a character's base animation.
 * @param characterId — the character identifier
 * @param layer — the layer definition
 * @returns the created layer
 */
export function addLayer(characterId: string, layer: AnimLayer): AnimLayer {
  let charLayers = layerRegistry.get(characterId);
  if (!charLayers) {
    charLayers = new Map();
    layerRegistry.set(characterId, charLayers);
  }
  charLayers.set(layer.name, { ...layer });
  return layer;
}

/**
 * Set a layer's blend weight.
 * @param characterId — the character identifier
 * @param layerName — the layer name
 * @param weight — new blend weight (0-1)
 */
export function setLayerWeight(characterId: string, layerName: string, weight: number): void {
  const charLayers = layerRegistry.get(characterId);
  if (!charLayers) return;
  const layer = charLayers.get(layerName);
  if (layer) {
    layer.weight = Math.max(0, Math.min(1, weight));
  }
}

/**
 * Remove a layer.
 * @param characterId — the character identifier
 * @param layerName — the layer name
 */
export function removeLayer(characterId: string, layerName: string): void {
  const charLayers = layerRegistry.get(characterId);
  if (charLayers) {
    charLayers.delete(layerName);
  }
}

/**
 * Get all layers for a character.
 * @param characterId — the character identifier
 * @returns array of layer definitions
 */
export function getLayers(characterId: string): AnimLayer[] {
  const charLayers = layerRegistry.get(characterId);
  if (!charLayers) return [];
  return Array.from(charLayers.values());
}

/**
 * Remove all layers for a character.
 * @param characterId — the character identifier
 */
export function clearLayers(characterId: string): void {
  layerRegistry.delete(characterId);
}

/**
 * Tick all active layers, updating loop state.
 * @param characterId — the character identifier
 * @param playhead — current playhead (0-1)
 * @returns array of active layer names
 */
export function tickLayers(characterId: string, playhead: number): string[] {
  const charLayers = layerRegistry.get(characterId);
  if (!charLayers) return [];
  const active: string[] = [];

  for (const layer of charLayers.values()) {
    if (!layer.active) continue;
    if (layer.loop && playhead >= 1) {
      // Loop boundary — could track loop counts here
    }
    active.push(layer.name);
  }
  return active;
}

/**
 * Set a layer active/inactive.
 * @param characterId — the character identifier
 * @param layerName — the layer name
 * @param active — whether to activate
 */
export function setLayerActive(characterId: string, layerName: string, active: boolean): void {
  const charLayers = layerRegistry.get(characterId);
  if (!charLayers) return;
  const layer = charLayers.get(layerName);
  if (layer) {
    layer.active = active;
  }
}

/**
 * Get layer by name.
 * @param characterId — the character identifier
 * @param layerName — the layer name
 * @returns the layer or undefined
 */
export function getLayer(characterId: string, layerName: string): AnimLayer | undefined {
  const charLayers = layerRegistry.get(characterId);
  return charLayers?.get(layerName);
}
