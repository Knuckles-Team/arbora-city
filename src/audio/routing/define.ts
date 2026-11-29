// GAME-AUDIO-ROUTING-R001 — Define audio output groups

/** Audio group categories. */
export const AUDIO_GROUPS = {
  voice: { name: 'voice', priority: 100 },
  sfx: { name: 'sfx', priority: 50 },
  music: { name: 'music', priority: 40 },
  ambient: { name: 'ambient', priority: 30 },
  vehicle: { name: 'vehicle', priority: 60 },
  ui: { name: 'ui', priority: 200 },
  explosion: { name: 'explosion', priority: 90 },
  footsteps: { name: 'footsteps', priority: 45 },
} as const;

/** An audio output group. */
export interface AudioGroup {
  /** Group name. */
  name: string;
  /** Priority (higher = more important for ducking). */
  priority: number;
  /** Volume multiplier (0-1). */
  volume: number;
  /** Muted state. */
  muted: boolean;
}

/** Registered audio groups. */
const groups = new Map<string, AudioGroup>();

/**
 * Initialize built-in audio groups.
 */
export function initAudioGroups(): void {
  for (const [key, group] of Object.entries(AUDIO_GROUPS)) {
    groups.set(key, {
      name: group.name,
      priority: group.priority,
      volume: 1.0,
      muted: false,
    });
  }
}

/**
 * Define a custom audio group.
 * @param name — the group name
 * @param priority — priority level (higher = more important)
 * @returns the created group
 */
export function defineAudioGroup(name: string, priority: number): AudioGroup {
  const group: AudioGroup = {
    name,
    priority,
    volume: 1.0,
    muted: false,
  };
  groups.set(name, group);
  return group;
}

/**
 * Get an audio group by name.
 * @param name — the group name
 * @returns the group or undefined
 */
export function getAudioGroup(name: string): AudioGroup | undefined {
  return groups.get(name);
}

/**
 * Get all audio groups.
 */
export function getAllAudioGroups(): AudioGroup[] {
  return Array.from(groups.values());
}

/**
 * Check if an audio group exists.
 * @param name — the group name
 * @returns true if defined
 */
export function hasAudioGroup(name: string): boolean {
  return groups.has(name);
}
