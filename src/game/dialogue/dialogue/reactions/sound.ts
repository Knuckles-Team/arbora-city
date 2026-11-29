// GAME-DIALOGUE-REACTIONS-R006

/** Audio event data for an NPC reaction sound. */
export interface ReactionSoundData {
  soundId: string;
  npcId: string;
  volume: number;
  pitch: number;
}

/** Default sound mappings for reaction types. */
const SOUND_MAP: Record<string, { volume: number; pitch: number }> = {
  angry: { volume: 0.9, pitch: 0.9 },
  happy: { volume: 0.8, pitch: 1.1 },
  confused: { volume: 0.7, pitch: 0.85 },
  surprised: { volume: 0.85, pitch: 1.05 },
  default: { volume: 0.75, pitch: 1.0 },
};

/**
 * Play a sound for an NPC reaction.
 * @param npcId - The NPC making the sound.
 * @param reactionType - The reaction type determining the sound.
 * @returns true if the sound was triggered.
 */
export function playSound(npcId: string, reactionType: string): boolean {
  const soundData: ReactionSoundData = {
    soundId: `npc-${reactionType}-${Date.now()}`,
    npcId,
    volume: SOUND_MAP[reactionType]?.volume ?? SOUND_MAP.default.volume,
    pitch: SOUND_MAP[reactionType]?.pitch ?? SOUND_MAP.default.pitch,
  };
  triggerSound(soundData);
  return true;
}

/**
 * Get the sound ID for a reaction type.
 */
export function getSoundId(npcId: string, reactionType: string): string {
  return `npc-${reactionType}-${npcId}`;
}

/**
 * Set a custom sound mapping for a reaction type.
 */
export function setSoundMapping(reactionType: string, volume: number, pitch: number): void {
  SOUND_MAP[reactionType] = { volume, pitch };
}

/**
 * Trigger a sound in the audio system.
 */
function triggerSound(soundData: ReactionSoundData): void {
  // At MVP, record for the audio system to consume.
  // The audio module picks up queued sounds.
  const queue = (globalThis as Record<string, unknown>)['__soundQueue__'] as
    | ReactionSoundData[]
    | undefined;
  if (queue) {
    queue.push(soundData);
  }
}

/**
 * Get all pending sounds for an NPC.
 */
export function getPendingSounds(npcId: string): ReactionSoundData[] {
  const queue = (globalThis as Record<string, unknown>)['__soundQueue__'] as
    | ReactionSoundData[]
    | undefined;
  if (!queue) return [];
  return queue.filter((s) => s.npcId === npcId);
}

/**
 * Clear sounds for an NPC.
 */
export function clearSounds(npcId: string): void {
  const queue = (globalThis as Record<string, unknown>)['__soundQueue__'] as
    | ReactionSoundData[]
    | undefined;
  if (queue) {
    const filtered = queue.filter((s) => s.npcId !== npcId);
    // @ts-expect-error - manipulating global state for game integration
    globalThis.__soundQueue__ = filtered;
  }
}
