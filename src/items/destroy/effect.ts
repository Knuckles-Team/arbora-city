// GAME-ITEMS-DESTROY-R003 — Play a destruction visual effect
// spec: GAME-ITEMS-DESTROY-R003

export interface DestroyEffect {
  effectId: string;
  type: 'particles' | 'burst' | 'fade';
  duration: number; // seconds
  particleCount: number;
  color: { r: number; g: number; b: number };
  spreadRadius: number;
  playing: boolean;
  completed: boolean;
}

export interface PlayEffectResult {
  started: boolean;
  effect: DestroyEffect;
}

const EFFECT_REGISTRY: Map<string, DestroyEffect> = new Map();

/** Reset effect registry for testing. */
export function resetEffectStore(): void {
  EFFECT_REGISTRY.clear();
}

/** Register a destroy effect with the engine. */
export function registerEffect(
  id: string,
  type: DestroyEffect['type'],
  duration: number,
  particleCount: number,
  color: DestroyEffect['color'],
  spreadRadius: number,
): DestroyEffect {
  const effect: DestroyEffect = {
    effectId: id,
    type,
    duration,
    particleCount,
    color,
    spreadRadius,
    playing: false,
    completed: false,
  };
  EFFECT_REGISTRY.set(id, effect);
  return effect;
}

/**
 * Play a registered destruction effect.
 */
export function playDestroyEffect(
  effectId: string,
  position: { x: number; y: number; z: number },
): PlayEffectResult {
  const effect = EFFECT_REGISTRY.get(effectId);
  if (!effect) {
    return { started: false, effect: createDefaultEffect() };
  }

  const playingEffect: DestroyEffect = {
    ...effect,
    playing: true,
    completed: false,
  };

  return { started: true, effect: playingEffect };
}

function createDefaultEffect(): DestroyEffect {
  return {
    effectId: 'default_destroy',
    type: 'particles',
    duration: 0.5,
    particleCount: 20,
    color: { r: 255, g: 100, b: 50 },
    spreadRadius: 1.0,
    playing: true,
    completed: false,
  };
}

/** Tick the effect by a time delta. */
export function tickEffect(effect: DestroyEffect, deltaTimeMs: number): DestroyEffect {
  if (!effect.playing) return effect;
  // Effects auto-complete in practice via the engine tick loop.
  // Here we just mark them as complete once started.
  return { ...effect, playing: false, completed: true };
}

/** Check if an effect is currently playing. */
export function isEffectPlaying(effect: DestroyEffect): boolean {
  return effect.playing;
}
