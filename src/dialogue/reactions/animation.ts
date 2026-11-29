// GAME-DIALOGUE-REACTIONS-R005

/**
 * Animation trigger data for an NPC reaction.
 */
export interface ReactionAnimationData {
  animationId: string;
  npcId: string;
  durationMs: number;
  priority: number; // higher overrides lower
}

/**
 * Play an animation for an NPC reaction.
 * @param npcId - The NPC to animate.
 * @param reactionType - The type of reaction triggering the animation.
 * @returns true if the animation was triggered.
 */
export function playAnimation(npcId: string, reactionType: string): boolean {
  const animData: ReactionAnimationData = {
    animationId: `${npcId}-${reactionType}`,
    npcId,
    durationMs: getAnimationDuration(reactionType),
    priority: getAnimationPriority(reactionType),
  };
  triggerAnimation(animData);
  return true;
}

/**
 * Get the animation ID associated with a reaction type.
 */
export function getAnimationId(npcId: string, reactionType: string): string {
  return `${npcId}-${reactionType}`;
}

/**
 * Get the default duration for a reaction animation.
 */
export function getAnimationDuration(reactionType: string): number {
  const durations: Record<string, number> = {
    angry: 500,
    happy: 300,
    confused: 800,
    surprised: 400,
    default: 600,
  };
  return durations[reactionType] ?? durations.default;
}

/**
 * Get the default priority for a reaction animation.
 */
export function getAnimationPriority(_reactionType: string): number {
  return 0;
}

/**
 * Queue an animation for an NPC.
 */
function triggerAnimation(animData: ReactionAnimationData): void {
  // At MVP, record the animation data for rendering to consume.
  // The renderer picks up queued animations and plays them.
  const queue = (globalThis as Record<string, unknown>)['__animationQueue__'] as
    | ReactionAnimationData[]
    | undefined;
  if (queue) {
    queue.push(animData);
  }
}

/**
 * Get all pending animations for an NPC.
 */
export function getPendingAnimations(npcId: string): ReactionAnimationData[] {
  const queue = (globalThis as Record<string, unknown>)['__animationQueue__'] as
    | ReactionAnimationData[]
    | undefined;
  if (!queue) return [];
  return queue.filter((a) => a.npcId === npcId);
}

/**
 * Clear animations for an NPC.
 */
export function clearAnimations(npcId: string): void {
  const queue = (globalThis as Record<string, unknown>)['__animationQueue__'] as
    | ReactionAnimationData[]
    | undefined;
  if (queue) {
    const filtered = queue.filter((a) => a.npcId !== npcId);
    // Replace via global state mutation
    // @ts-expect-error - manipulating global state for game integration
    globalThis.__animationQueue__ = filtered;
  }
}
