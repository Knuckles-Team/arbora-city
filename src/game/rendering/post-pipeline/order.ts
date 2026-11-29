// GAME-RENDERING-POSTPIPELINE-R001 — Pipeline order definition
// spec: GAME-RENDERING-POSTPIPELINE-R001

/** Post-processing effect name. */
export type PostEffect =
  | 'bloom'
  | 'motionBlur'
  | 'dof'
  | 'colorGrading'
  | 'vignette'
  | 'chromaticAberration'
  | 'tonemap'
  | 'aa';

/** Effect priority (lower = processed first). */
export interface OrderedEffect {
  /** Effect name. */
  name: PostEffect;
  /** Render priority (lower first). */
  priority: number;
}

/** Pipeline order configuration. */
export interface PipelineOrderConfig {
  /** Ordered effect list. */
  effects: OrderedEffect[];
}

const DEFAULT_ORDER: OrderedEffect[] = [
  { name: 'bloom', priority: 1 },
  { name: 'motionBlur', priority: 2 },
  { name: 'dof', priority: 3 },
  { name: 'colorGrading', priority: 4 },
  { name: 'tonemap', priority: 5 },
  { name: 'aa', priority: 6 },
  { name: 'vignette', priority: 7 },
  { name: 'chromaticAberration', priority: 8 },
];

/**
 * Define the order of post-processing effects.
 * @param order - Array of ordered effects.
 * @returns The pipeline order configuration.
 */
export function definePipelineOrder(order: OrderedEffect[]): PipelineOrderConfig {
  return { effects: [...order] };
}

/**
 * Get the default effect order.
 * @returns Default ordered effects.
 */
export function getDefaultOrder(): OrderedEffect[] {
  return [...DEFAULT_ORDER];
}

/**
 * Get effects sorted by priority.
 * @param effects - Effect list.
 * @returns Sorted effects (lowest priority first).
 */
export function getSortedEffects(effects: OrderedEffect[]): OrderedEffect[] {
  return [...effects].sort((a, b) => a.priority - b.priority);
}

/**
 * Insert an effect at a specific position in the order.
 * @param effects - Current effect list.
 * @param effect - Effect to insert.
 * @returns New ordered list.
 */
export function insertEffect(
  effects: OrderedEffect[],
  effect: OrderedEffect,
): OrderedEffect[] {
  return [...effects, effect].sort((a, b) => a.priority - b.priority);
}

/**
 * Remove an effect from the order.
 * @param effects - Current effect list.
 * @param name - Effect name to remove.
 * @returns New list without the effect.
 */
export function removeEffect(
  effects: OrderedEffect[],
  name: PostEffect,
): OrderedEffect[] {
  return effects.filter((e) => e.name !== name);
}

/**
 * Get all available post-processing effect names.
 */
export function getAvailableEffects(): PostEffect[] {
  return ['bloom', 'motionBlur', 'dof', 'colorGrading', 'vignette', 'chromaticAberration', 'tonemap', 'aa'];
}

/**
 * Get the effect at a given index (0-based, after sorting).
 * @param effects - Effect list.
 * @param index - Index to get.
 * @returns Effect at index, or undefined.
 */
export function getEffectAt(effects: OrderedEffect[], index: number): OrderedEffect | undefined {
  const sorted = getSortedEffects(effects);
  return sorted[index];
}

/**
 * Get the total number of effects in the pipeline.
 * @param effects - Effect list.
 * @returns Count.
 */
export function getEffectCount(effects: OrderedEffect[]): number {
  return effects.length;
}
