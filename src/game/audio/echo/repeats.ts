// GAME-AUDIO-ECHO-R003 — Echo repeats configuration

/**
 * Get the maximum number of repeats supported.
 */
const MAX_REPEATS = 20;

/**
 * Validate and clamp a repeat count.
 * @param repeats — requested number of repeats
 * @returns clamped repeat count
 */
export function clampRepeats(repeats: number): number {
  return Math.max(0, Math.min(repeats, MAX_REPEATS));
}

/**
 * Calculate the feedback value per repeat for a given total repeat count.
 * Each successive repeat is attenuated to prevent infinite buildup.
 * @param totalRepeats — total number of desired repeats
 * @returns feedback value (0.0 to 1.0) that gives approximately the desired number of audible repeats
 */
export function repeatsToFeedback(totalRepeats: number): number {
  const clamped = clampRepeats(totalRepeats);
  if (clamped <= 0) return 0;
  if (clamped >= MAX_REPEATS) return 0.99;
  // Each repeat reduces volume exponentially
  return Math.pow(0.5, 1 / clamped);
}

/**
 * Calculate the number of audible repeats given a feedback value.
 * A repeat is considered audible if its gain is above 0.01.
 * @param feedback — feedback value (0.0 to 1.0)
 * @returns estimated number of audible repeats
 */
export function feedbackToRepeats(feedback: number): number {
  if (feedback <= 0) return 0;
  if (feedback >= 0.99) return MAX_REPEATS;
  const limit = 0.01;
  let repeats = 0;
  let gain = 1.0;
  while (gain > limit && repeats < MAX_REPEATS) {
    gain *= feedback;
    repeats++;
  }
  return repeats;
}
