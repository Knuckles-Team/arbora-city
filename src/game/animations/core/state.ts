// GAME-ANIMATIONS-CORE-R006 — Track animation state

/** Animation state enum. */
export const AnimationState = {
  Idle: 'idle',
  Playing: 'playing',
  Stopped: 'stopped',
  Blending: 'blending',
} as const;
export type AnimationState = (typeof AnimationState)[keyof typeof AnimationState];

/** Per-character animation state. */
export interface CharacterAnimState {
  characterId: string;
  currentAnimation: string | null;
  state: AnimationState;
  playhead: number;
  loops: number;
  startedAt: number;
}

/** Animation state registry. */
const stateRegistry = new Map<string, CharacterAnimState>();

/**
 * Set the animation state for a character.
 * @param characterId — the character identifier
 * @param animation — animation name
 * @param state — new animation state
 * @param playhead — current playhead position (0-1 normalized)
 * @returns the updated state
 */
export function setAnimationState(
  characterId: string,
  animation: string | null,
  state: AnimationState,
  playhead = 0,
): CharacterAnimState {
  let entry = stateRegistry.get(characterId);
  if (!entry) {
    entry = {
      characterId,
      currentAnimation: animation,
      state,
      playhead,
      loops: 0,
      startedAt: performance.now(),
    };
  } else {
    entry.currentAnimation = animation;
    entry.state = state;
    entry.playhead = playhead;
    if (state === AnimationState.Playing) {
      entry.startedAt = performance.now();
    }
  }
  stateRegistry.set(characterId, entry);
  return entry;
}

/**
 * Get animation state for a character.
 * @param characterId — the character identifier
 * @returns the state or undefined
 */
export function getAnimationState(characterId: string): CharacterAnimState | undefined {
  return stateRegistry.get(characterId);
}

/**
 * Get all registered animation states.
 */
export function getAllStates(): CharacterAnimState[] {
  return Array.from(stateRegistry.values());
}

/**
 * Check if a character has an active (playing) animation.
 * @param characterId — the character identifier
 * @returns true if playing
 */
export function isPlaying(characterId: string): boolean {
  const s = stateRegistry.get(characterId);
  return s?.state === AnimationState.Playing;
}

/**
 * Clear a character's animation state.
 * @param characterId — the character identifier
 */
export function clearState(characterId: string): void {
  stateRegistry.delete(characterId);
}

/**
 * Clear all animation states.
 */
export function clearAllStates(): void {
  stateRegistry.clear();
}
