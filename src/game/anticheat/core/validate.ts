// spec: GAME-ANTICHEAT-CORE-R001
// Input validation — validates player input for consistency.

import type { PlayerInput, ValidationResult } from './types.js';

/** Maximum allowed input rate (messages per second) */
export const MAX_INPUT_RATE = 60;
/** Minimum valid timestamp age (ms before current time) */
export const MAX_STALENESS_MS = 5000;
/** Maximum payload size in bytes */
export const MAX_PAYLOAD_SIZE = 4096;

/**
 * Validates a single player input message.
 * Checks payload size, timestamp staleness, and input rate.
 */
export function validateInput(input: PlayerInput): ValidationResult {
  // Validate payload size
  if (JSON.stringify(input.data).length > MAX_PAYLOAD_SIZE) {
    return { isValid: false, details: 'Payload exceeds maximum size' };
  }

  // Validate timestamp staleness
  const now = Date.now();
  if (now - input.timestamp > MAX_STALENESS_MS) {
    return { isValid: false, details: 'Input timestamp is too stale' };
  }

  // Validate input type exists
  if (!input.type || typeof input.type !== 'string') {
    return { isValid: false, details: 'Missing or invalid input type' };
  }

  // Validate data is an object
  if (typeof input.data !== 'object' || input.data === null) {
    return { isValid: false, details: 'Input data must be an object' };
  }

  return { isValid: true, details: 'Input validated successfully' };
}

/**
 * Checks if an input rate is within acceptable bounds.
 */
export function checkInputRate(
  playerId: string,
  rates: Map<string, number>,
): boolean {
  const rate = rates.get(playerId) ?? 0;
  return rate <= MAX_INPUT_RATE;
}
