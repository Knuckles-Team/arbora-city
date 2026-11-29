// <GAME-JOIN-AUTH-R003>-R003

import type { RateLimitEntry, AuthResult } from '../../types/join.js';

const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 100;

/** In-memory rate-limit store keyed by source identifier. */
const rateLimits: Map<string, RateLimitEntry> = new Map();

/**
 * Check whether a source identifier has exceeded the rate limit.
 * @param source - The source identifier (IP, player ID, etc.).
 * @returns An AuthResult with rateLimitRemaining on success.
 */
export function checkRateLimit(source: string): AuthResult {
  const now = Date.now();
  let entry = rateLimits.get(source);

  if (!entry || now - entry.windowStart >= entry.windowMs) {
    // Window expired, start a new one
    entry = {
      source,
      count: 0,
      windowStart: now,
      windowMs: RATE_LIMIT_WINDOW_MS,
      maxRequests: MAX_REQUESTS_PER_WINDOW,
    };
  }

  if (entry.count >= entry.maxRequests) {
    return {
      valid: false,
      error: 'Rate limit exceeded',
      rateLimitRemaining: 0,
    };
  }

  return {
    valid: true,
    rateLimitRemaining: entry.maxRequests - entry.count,
  };
}

/**
 * Record a request from a source, incrementing the counter.
 * @param source - The source identifier.
 */
export function recordRequest(source: string): void {
  const now = Date.now();
  let entry = rateLimits.get(source);

  if (!entry || now - entry.windowStart >= entry.windowMs) {
    entry = {
      source,
      count: 0,
      windowStart: now,
      windowMs: RATE_LIMIT_WINDOW_MS,
      maxRequests: MAX_REQUESTS_PER_WINDOW,
    };
    rateLimits.set(source, entry);
  }

  entry.count += 1;
}
