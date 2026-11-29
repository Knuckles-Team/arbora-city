// spec: GAME-AUTH-R007
// <GAME-AUTH-R007-001>
// <GAME-AUTH-R007-002>
// <GAME-AUTH-R007-003>

import type { PasswordPolicy } from './types.js';

/** Default password policy configuration */
export const passwordPolicy: PasswordPolicy = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireDigit: true,
  requireSpecial: true,
  specialCharacters: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  maxAgeDays: 90,
};

/**
 * Validate a password against the current policy.
 * @returns list of policy violations, empty if valid
 */
export function validatePassword(password: string, policy: PasswordPolicy = passwordPolicy): string[] {
  const violations: string[] = [];

  if (password.length < policy.minLength) {
    violations.push(`Minimum length is ${policy.minLength} characters`);
  }

  if (policy.requireUppercase && !/[A-Z]/.test(password)) {
    violations.push('Must contain an uppercase letter');
  }

  if (policy.requireLowercase && !/[a-z]/.test(password)) {
    violations.push('Must contain a lowercase letter');
  }

  if (policy.requireDigit && !/[0-9]/.test(password)) {
    violations.push('Must contain a digit');
  }

  if (policy.requireSpecial && !/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
    violations.push('Must contain a special character');
  }

  return violations;
}

/**
 * Hash a password for storage (in-memory SHA-256).
 */
export function hashPassword(password: string): string {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  // Use crypto.subtle for hashing
  // In production this would use bcrypt or argon2
  return crypto
    .subtle.digest('SHA-256', data)
    .then(hash => {
      return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
    });
}

/**
 * Verify a password against a stored hash.
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const computed = await hashPassword(password);
  return computed === hash;
}

/**
 * Check if a password has expired based on the policy.
 */
export function isPasswordExpired(createdAt: number, policy: PasswordPolicy = passwordPolicy): boolean {
  const maxAgeMs = policy.maxAgeDays * 24 * 60 * 60 * 1000;
  return Date.now() - createdAt > maxAgeMs;
}
