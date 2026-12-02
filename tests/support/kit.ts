// @ts-nocheck
/**
 * @file tests/support/kit.ts
 * @description Test utilities for asset kit validation and public directory paths.
 */
import { execSync } from 'child_process';
import { readFileSync } from 'fs';

/** The root of the repository (where package.json lives). */
export const REPO_ROOT = execSync('git rev-parse --show-toplevel', { encoding: 'utf-8' }).trim();

/** Public output directory where the engine package lives. */
export const PUBLIC_DIR = `${REPO_ROOT}/public`;

/** Whether the asset kit has been built (check for kit/ directory and style files). */
export const kitBuilt = () => {
  const stylePath = `${REPO_ROOT}/kit/style/palette.json`;
  try {
    readFileSync(stylePath);
    return true;
  } catch {
    return false;
  }
};
