// spec: GAME-MODDING-VALIDATION-R003
// GAME-MODDING-VALIDATION-R003 — Mod version compatibility checking

/**
 * Checks whether a mod's required game version is compatible with the current game version.
 * Supports >=, <=, =, and range (e.g., ">=1.0.0 <=2.0.0") syntax.
 * <GAME-MODDING-VALIDATION-R005>
 */
export function checkCompatibility(
  requiredVersion: string,
  currentVersion: string,
): boolean {
  // Parse the constraint (supports compound: ">=1.0.0 <=2.0.0")
  const constraints = requiredVersion.split(/\s+/);

  for (const constraint of constraints) {
    if (!checkSingleConstraint(constraint, currentVersion)) {
      return false;
    }
  }

  return true;
}

/**
 * Checks a single version constraint against a version.
 * <GAME-MODDING-VALIDATION-R005>
 */
function checkSingleConstraint(constraint: string, version: string): boolean {
  if (constraint.startsWith('>=')) {
    return compareVersions(version, constraint.slice(2)) >= 0;
  }
  if (constraint.startsWith('<=')) {
    return compareVersions(version, constraint.slice(2)) <= 0;
  }
  if (constraint.startsWith('>')) {
    return compareVersions(version, constraint.slice(1)) > 0;
  }
  if (constraint.startsWith('<')) {
    return compareVersions(version, constraint.slice(1)) < 0;
  }
  // Exact match
  return compareVersions(version, constraint) === 0;
}

/** Compare two semver strings: returns -1, 0, or 1 */
function compareVersions(a: string, b: string): number {
  const aParts = a.split('.').map(Number);
  const bParts = b.split('.').map(Number);

  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const av = aParts[i] ?? 0;
    const bv = bParts[i] ?? 0;
    if (av < bv) return -1;
    if (av > bv) return 1;
  }
  return 0;
}
