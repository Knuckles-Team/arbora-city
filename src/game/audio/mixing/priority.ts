// GAME-AUDIO-MIXING-R004 — Channel prioritization

/** Priority levels for audio channels. */
export const ChannelPriority = {
  Lowest: 0,
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
} as const;
export type ChannelPriority = (typeof ChannelPriority)[keyof typeof ChannelPriority];

/**
 * Compare two channel priorities.
 * @param a — first priority
 * @param b — second priority
 * @returns positive if a > b, negative if a < b, 0 if equal
 */
export function comparePriority(a: ChannelPriority, b: ChannelPriority): number {
  return a - b;
}

/**
 * Check if priority a is higher than priority b.
 */
export function isHigherPriority(a: ChannelPriority, b: ChannelPriority): boolean {
  return a > b;
}

/**
 * Get the highest priority from an array of priorities.
 */
export function highestPriority(priorities: ChannelPriority[]): ChannelPriority {
  if (priorities.length === 0) return ChannelPriority.Medium;
  return priorities.reduce((highest, p) => (p > highest ? p : highest));
}

/**
 * Check if a priority is critical (e.g., UI warnings, system alerts).
 */
export function isCritical(priority: ChannelPriority): boolean {
  return priority === ChannelPriority.Critical;
}

/**
 * Check if a priority is high enough to duck medium/low channels.
 */
export function shouldDuck(priority: ChannelPriority): boolean {
  return priority >= ChannelPriority.High;
}

/**
 * Get the priority for a channel type.
 * @param type — channel type
 * @returns the appropriate priority level
 */
export function getChannelPriority(type: string): ChannelPriority {
  switch (type) {
    case 'ui':
    case 'alert':
      return ChannelPriority.Critical;
    case 'sfx':
    case 'voice':
      return ChannelPriority.High;
    case 'music':
      return ChannelPriority.Medium;
    case 'ambient':
      return ChannelPriority.Low;
    default:
      return ChannelPriority.Medium;
  }
}
