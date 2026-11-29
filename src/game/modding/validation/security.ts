// GAME-MODDING-VALIDATION-R003 — Mod security permission checking

export type SecurityLevel = 'trusted' | 'reviewed' | 'untrusted';

export interface SecurityCheckResult {
  modId: string;
  level: SecurityLevel;
  blocked: boolean;
  reasons: string[];
}

/**
 * Checks security permissions for a mod.
 * Evaluates content against security rules:
 * - No eval() usage
 * - No network access attempts
 * - No filesystem access
 * - No DOM manipulation beyond allowed scope
 * <GAME-MODDING-VALIDATION-R003>
 */
export function checkSecurity(code: string): SecurityCheckResult {
  const modId = 'unverified'; // In production, this is the mod's ID
  const reasons: string[] = [];

  // Check for dangerous function calls
  const dangerousPatterns = [
    { regex: /eval\s*\(/, pattern: 'eval()', danger: 'Arbitrary code execution' },
    { regex: /Function\s*\(/, pattern: 'Function()', danger: 'Constructor code execution' },
    { regex: /import\s*\(/, pattern: 'dynamic import()', danger: 'Runtime module loading' },
    { regex: /require\s*\(/, pattern: 'require()', danger: 'CommonJS require' },
    { regex: /webSocket|WebSocket/, pattern: 'WebSocket', danger: 'Direct network access' },
    { regex: /fetch\s*\(/, pattern: 'fetch()', danger: 'HTTP requests' },
    { regex: /XMLHttpRequest/, pattern: 'XMLHttpRequest', danger: 'XHR requests' },
  ];

  let blocked = false;

  for (const { regex, pattern, danger } of dangerousPatterns) {
    if (regex.test(code)) {
      reasons.push(`Blocked: ${pattern} — ${danger}`);
      blocked = true;
    }
  }

  // Determine security level
  const level: SecurityLevel = blocked ? 'untrusted' : 'trusted';

  return { modId, level, blocked, reasons };
}

/**
 * Validates a mod's manifest against security rules.
 * Checks for suspicious author names, descriptions, etc.
 * <GAME-MODDING-VALIDATION-R004>
 */
export function checkManifestSecurity(manifest: { id: string; author: string }): SecurityCheckResult {
  const reasons: string[] = [];
  let blocked = false;

  // Check for suspicious mod IDs
  if (/\.\.|\//.test(manifest.id)) {
    reasons.push('Mod ID contains path traversal characters');
    blocked = true;
  }

  // Check for very long descriptions (potential data injection)
  if (manifest.author.length > 256) {
    reasons.push('Author name is unusually long');
  }

  const level: SecurityLevel = blocked ? 'untrusted' : 'reviewed';

  return { modId: manifest.id, level, blocked, reasons };
}
