// GAME-AUDIO-REVERB-R001 — Define reverb types (room, hall, cave, etc.)

/** Predefined reverb types. */
export const REVERB_TYPES = {
  room: {
    name: 'room',
    decayTime: 0.8,
    preDelay: 0.01,
    damping: 0.5,
    wet: 0.3,
    dry: 1.0,
    width: 1.0,
  },
  hall: {
    name: 'hall',
    decayTime: 2.5,
    preDelay: 0.02,
    damping: 0.3,
    wet: 0.5,
    dry: 1.0,
    width: 1.0,
  },
  cave: {
    name: 'cave',
    decayTime: 3.0,
    preDelay: 0.03,
    damping: 0.1,
    wet: 0.7,
    dry: 1.0,
    width: 0.8,
  },
  chamber: {
    name: 'chamber',
    decayTime: 1.2,
    preDelay: 0.015,
    damping: 0.7,
    wet: 0.4,
    dry: 1.0,
    width: 1.0,
  },
  outdoor: {
    name: 'outdoor',
    decayTime: 0.2,
    preDelay: 0.005,
    damping: 1.0,
    wet: 0.0,
    dry: 1.0,
    width: 1.0,
  },
} as const;

/** A single reverb type definition. */
export interface ReverbType {
  name: string;
  decayTime: number;
  preDelay: number;
  damping: number;
  wet: number;
  dry: number;
  width: number;
}

/** Registered reverb types. */
const reverbTypes = new Map<string, ReverbType>();

/**
 * Initialize built-in reverb types.
 */
export function initReverbTypes(): void {
  for (const [key, type] of Object.entries(REVERB_TYPES)) {
    reverbTypes.set(key, { ...type });
  }
}

/**
 * Define a custom reverb type.
 * @param name — the reverb type name
 * @param typeDef — the reverb type definition
 */
export function defineReverbType(name: string, typeDef: ReverbType): void {
  reverbTypes.set(name, { ...typeDef });
}

/**
 * Get a reverb type by name.
 * @param name — the reverb type name
 * @returns the reverb type or undefined
 */
export function getReverbType(name: string): ReverbType | undefined {
  return reverbTypes.get(name);
}

/**
 * Get all registered reverb types.
 */
export function getAllReverbTypes(): ReverbType[] {
  return Array.from(reverbTypes.values());
}

/**
 * Check if a reverb type exists.
 * @param name — the reverb type name
 * @returns true if defined
 */
export function hasReverbType(name: string): boolean {
  return reverbTypes.has(name);
}
