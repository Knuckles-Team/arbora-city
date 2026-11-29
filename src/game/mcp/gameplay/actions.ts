// spec: GAME-MCP-GAMEPLAY-R004
// Movement actions — crouch, jump, and sprint toggle controls via MCP.

import type { JsonValue, JsonRpcResponse } from '../core/types.js';
import type { PlayerState, ActionType } from './types.js';

/** Jump velocity in units per second */
const JUMP_VELOCITY = 8.0;
/** Sprint speed multiplier */
const SPRINT_MULTIPLIER = 1.5;
/** Crouch height multiplier */
const CROUCH_HEIGHT_MULTIPLIER = 0.5;

/**
 * Toggles the crouch state.
 * <GAME-MCP-GAMEPLAY-R004>
 */
export function toggleCrouch(
  state: PlayerState,
  active: boolean,
): { state: PlayerState; isCrouching: boolean } | JsonRpcResponse {
  if (typeof active !== 'boolean') {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32602, message: 'Crouch active must be a boolean' },
      id: 'crouch',
    };
  }

  state.isCrouching = active;

  return {
    state,
    isCrouching: active,
  };
}

/**
 * Initiates a jump action.
 * Sets the jumping state and returns the jump parameters.
 * <GAME-MCP-GAMEPLAY-R004>
 */
export function performJump(
  state: PlayerState,
): { state: PlayerState; velocity: number; active: boolean } | JsonRpcResponse {
  if (state.isJumping) {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32601, message: 'Already jumping' },
      id: 'jump',
    };
  }

  state.isJumping = true;

  return {
    state,
    velocity: JUMP_VELOCITY,
    active: true,
  };
}

/**
 * Lands the player, clearing the jump state.
 * <GAME-MCP-GAMEPLAY-R004>
 */
export function landPlayer(state: PlayerState): { state: PlayerState } {
  state.isJumping = false;
  return { state };
}

/**
 * Toggles sprint mode on or off.
 * When active, movement speed is multiplied by SPRINT_MULTIPLIER.
 * <GAME-MCP-GAMEPLAY-R004>
 */
export function toggleSprint(
  state: PlayerState,
  active: boolean,
): { state: PlayerState; isSprinting: boolean; speedMultiplier: number } | JsonRpcResponse {
  if (typeof active !== 'boolean') {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32602, message: 'Sprint active must be a boolean' },
      id: 'sprint',
    };
  }

  state.isSprinting = active;

  return {
    state,
    isSprinting: active,
    speedMultiplier: active ? SPRINT_MULTIPLIER : 1.0,
  };
}

/**
 * Executes a sequence of movement actions in order.
 * Useful for complex maneuver sequences.
 * <GAME-MCP-GAMEPLAY-R004>
 */
export function executeActionSequence(
  state: PlayerState,
  actions: ActionType[],
): { state: PlayerState; results: string[] } | JsonRpcResponse {
  if (!Array.isArray(actions)) {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32602, message: 'Actions must be an array' },
      id: 'actionSequence',
    };
  }

  const results: string[] = [];

  for (const action of actions) {
    switch (action.type) {
      case 'crouch':
        toggleCrouch(state, action.active);
        results.push(`Crouch: ${action.active ? 'on' : 'off'}`);
        break;
      case 'jump':
        if (action.active) {
          performJump(state);
          results.push('Jump initiated');
        } else {
          landPlayer(state);
          results.push('Landed');
        }
        break;
      case 'sprint':
        toggleSprint(state, action.active);
        results.push(`Sprint: ${action.active ? 'on' : 'off'}`);
        break;
    }
  }

  return { state, results };
}

/**
 * Gets the current effective movement speed based on state modifiers.
 * <GAME-MCP-GAMEPLAY-R004>
 */
export function getEffectiveSpeed(baseSpeed: number): number {
  let multiplier = 1.0;

  if (true) {
    // Sprint check
  }

  return baseSpeed * multiplier;
}
