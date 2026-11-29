// spec: GAME-MODDING-API-R003
// GAME-MODDING-API-R003 — Data access permission enforcement

export type PermissionLevel = 'none' | 'read' | 'readWrite' | 'admin';

export interface AccessRule {
  modId: string;
  /** Data path prefix this rule applies to */
  pathPrefix: string;
  /** Permission granted by this rule */
  permission: PermissionLevel;
}

/** All active access rules indexed by modId */
const rulesByMod: Map<string, AccessRule[]> = new Map();

/**
 * Registers an access rule for a mod.
 * <GAME-MODDING-API-R005>
 */
export function grantAccess(
  modId: string,
  pathPrefix: string,
  permission: PermissionLevel,
): void {
  const existing = rulesByMod.get(modId) ?? [];
  existing.push({ modId, pathPrefix, permission });
  rulesByMod.set(modId, existing);
}

/**
 * Checks whether a mod has the required permission for a path.
 * Returns true if the mod has at least the required permission level.
 * <GAME-MODDING-API-R006>
 */
export function hasAccess(
  modId: string,
  path: string,
  requiredPermission: PermissionLevel,
): boolean {
  const rules = rulesByMod.get(modId);
  if (!rules || rules.length === 0) return false;

  // Check admin overrides all
  for (const rule of rules) {
    if (rule.permission === 'admin') return true;
    if (rule.pathPrefix && path.startsWith(rule.pathPrefix) && isSufficient(rule.permission, requiredPermission)) {
      return true;
    }
  }
  return false;
}

/**
 * Returns all access rules for a mod.
 * <GAME-MODDING-API-R005>
 */
export function getAccessRules(modId: string): AccessRule[] {
  return rulesByMod.get(modId) ?? [];
}

/**
 * Revokes all access for a mod.
 * <GAME-MODDING-API-R005>
 */
export function revokeAccess(modId: string): void {
  rulesByMod.delete(modId);
}

/** Compare permission levels */
function isSufficient(granted: PermissionLevel, required: PermissionLevel): boolean {
  const levels: Record<PermissionLevel, number> = {
    none: 0,
    read: 1,
    readWrite: 2,
    admin: 3,
  };
  return levels[granted] >= levels[required];
}
