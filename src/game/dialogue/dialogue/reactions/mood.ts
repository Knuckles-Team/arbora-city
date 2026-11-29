// GAME-DIALOGUE-REACTIONS-R001

/** Mood levels for an NPC during dialogue. */
export const MoodLevel = {
  Hostile: -3,
  Angry: -2,
  Annoyed: -1,
  Neutral: 0,
  Friendly: 1,
  Happy: 2,
  Elated: 3,
} as const;
export type MoodLevel = (typeof MoodLevel)[keyof typeof MoodLevel];

/** A mapping of mood levels to display labels. */
export const MOOD_LABELS: Record<MoodLevel, string> = {
  [MoodLevel.Hostile]: 'Hostile',
  [MoodLevel.Angry]: 'Angry',
  [MoodLevel.Annoyed]: 'Annoyed',
  [MoodLevel.Neutral]: 'Neutral',
  [MoodLevel.Friendly]: 'Friendly',
  [MoodLevel.Happy]: 'Happy',
  [MoodLevel.Elated]: 'Elated',
};

/** Current mood state for an NPC. */
export interface MoodState {
  npcId: string;
  level: MoodLevel;
  lastModified: number;
  decayRate: number; // mood units per second
}

/** Default decay rate for mood. */
const DEFAULT_DECAY_RATE = 0.05;
const MOOD_MIN = MoodLevel.Hostile;
const MOOD_MAX = MoodLevel.Elated;

const moodStates: Map<string, MoodState> = new Map();

/**
 * Get or create the mood state for an NPC.
 */
export function getMoodState(npcId: string): MoodState {
  if (!moodStates.has(npcId)) {
    moodStates.set(npcId, {
      npcId,
      level: MoodLevel.Neutral,
      lastModified: Date.now(),
      decayRate: DEFAULT_DECAY_RATE,
    });
  }
  return moodStates.get(npcId)!;
}

/**
 * Set the mood for an NPC.
 */
export function setMood(npcId: string, level: MoodLevel): void {
  const state = getMoodState(npcId);
  state.level = clamp(level);
  state.lastModified = Date.now();
}

/**
 * Get the current mood level for an NPC.
 */
export function getMood(npcId: string): MoodLevel {
  return getMoodState(npcId).level;
}

/**
 * Get the mood label for an NPC.
 */
export function getMoodLabel(npcId: string): string {
  const level = getMood(npcId);
  return MOOD_LABELS[level] || 'Unknown';
}

/**
 * Get the raw mood level for an NPC.
 */
export function getMoodLevel(npcId: string): MoodLevel {
  return getMoodState(npcId).level;
}

/**
 * Check if an NPC is in a specific mood range.
 */
export function isInMoodRange(npcId: string, min: MoodLevel, max: MoodLevel): boolean {
  const level = getMood(npcId);
  return level >= min && level <= max;
}

/**
 * Get all mood states.
 */
export function getAllMoods(): MoodState[] {
  return [...moodStates.values()];
}

function clamp(level: MoodLevel): MoodLevel {
  if (level < MOOD_MIN) return MOOD_MIN;
  if (level > MOOD_MAX) return MOOD_MAX;
  return level;
}
