// GAME-MODDING-VALIDATION-R001 — Mod file format validation

import type { ModManifest } from '../loading/discover.js';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/** Required manifest fields */
const REQUIRED_FIELDS: (keyof ModManifest)[] = [
  'id',
  'name',
  'version',
  'author',
  'description',
  'dependencies',
  'gameVersion',
  'entryPoint',
  'enabled',
];

/**
 * Validates a mod manifest's format and required fields.
 * Returns a ValidationResult with all errors and warnings.
 * <GAME-MODDING-VALIDATION-R001>
 */
export function validateFormat(manifest: ModManifest): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check required fields
  for (const field of REQUIRED_FIELDS) {
    const value = manifest[field];
    if (value === undefined || value === null) {
      errors.push(`Missing required field: ${field}`);
    } else if (typeof value === 'string' && value.trim() === '') {
      errors.push(`Field "${field}" is empty`);
    }
  }

  // Validate version format (semver)
  if (manifest.version && !isValidSemver(manifest.version)) {
    warnings.push(`Version "${manifest.version}" does not follow semver format`);
  }

  // Validate entry point
  if (manifest.entryPoint && !isValidEntryPoint(manifest.entryPoint)) {
    warnings.push(`Entry point "${manifest.entryPoint}" may not be valid`);
  }

  // Validate dependencies array
  if (manifest.dependencies && !Array.isArray(manifest.dependencies)) {
    errors.push('Dependencies must be an array');
  }

  // Validate enabled is boolean
  if (typeof manifest.enabled !== 'boolean') {
    errors.push('Enabled must be a boolean value');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validates a mod file's binary content.
 * Checks file signature, size limits, and format.
 * <GAME-MODDING-VALIDATION-R002>
 */
export function validateModFile(data: Uint8Array, fileName: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check file size (max 50 MB)
  const maxSize = 50 * 1024 * 1024;
  if (data.length > maxSize) {
    errors.push(`Mod file exceeds maximum size of 50 MB (${data.length} bytes)`);
  }

  // Check for ZIP format signature
  if (fileName.endsWith('.zip')) {
    if (data.length < 4 || data[0] !== 0x50 || data[1] !== 0x4b) {
      errors.push('File does not have a valid ZIP signature');
    }
  }

  // Check for JS file extension
  if (fileName.endsWith('.js') || fileName.endsWith('.mjs')) {
    // JS files should have valid content
    const text = new TextDecoder().decode(data.slice(0, 1024));
    if (text.trim().length === 0) {
      warnings.push('Mod file appears to be empty');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/** Check semver format */
function isValidSemver(version: string): boolean {
  return /^(\d+)\.(\d+)\.(\d+)(-[a-zA-Z0-9.]+)?$/.test(version);
}

/** Check entry point has valid file extension */
function isValidEntryPoint(path: string): boolean {
  return /\.(js|mjs|ts)$/.test(path);
}
