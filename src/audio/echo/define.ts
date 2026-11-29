// GAME-AUDIO-ECHO-R001 — Echo type definitions

/** Supported echo types with their default parameters. */
export interface EchoType {
  name: string;
  delay: number;         // milliseconds
  feedback: number;      // 0.0 to 1.0
  repeats: number;       // number of echo repeats
}

/** Predefined echo types. */
export const ECHO_TYPES: Record<string, EchoType> = {
  delay: {
    name: 'delay',
    delay: 300,
    feedback: 0.4,
    repeats: 3,
  },
  slap: {
    name: 'slap',
    delay: 50,
    feedback: 0.6,
    repeats: 2,
  },
  canyon: {
    name: 'canyon',
    delay: 500,
    feedback: 0.5,
    repeats: 5,
  },
};

/** Default echo type used when no type is specified. */
export const DEFAULT_ECHO_TYPE: EchoType = ECHO_TYPES.delay;

/**
 * Get an echo type by name.
 * @param name — echo type identifier
 * @returns the EchoType or undefined if not found
 */
export function getEchoType(name: string): EchoType | undefined {
  return ECHO_TYPES[name] ?? undefined;
}

/**
 * List all available echo type names.
 */
export function listEchoTypes(): string[] {
  return Object.keys(ECHO_TYPES);
}

/**
 * Create a custom echo type.
 * @param name — unique identifier
 * @param params — echo parameters
 */
export function defineEchoType(
  name: string,
  params: Partial<EchoType>,
): void {
  ECHO_TYPES[name] = {
    name,
    delay: params.delay ?? DEFAULT_ECHO_TYPE.delay,
    feedback: params.feedback ?? DEFAULT_ECHO_TYPE.feedback,
    repeats: params.repeats ?? DEFAULT_ECHO_TYPE.repeats,
  };
}

/**
 * Get all defined echo types as an array.
 */
export function getAllEchoTypes(): EchoType[] {
  return Object.values(ECHO_TYPES);
}
