// <GAME-PLAYER-GAMERTAG-R001>-R001
// <GAME-PLAYER-GAMERTAG-R002>-R002
// <GAME-PLAYER-GAMERTAG-R003>-R003
// <GAME-PLAYER-GAMERTAG-R004>-R004
// <GAME-PLAYER-GAMERTAG-R005>-R005
// <GAME-PLAYER-GAMERTAG-R006>-R006
// <GAME-PLAYER-GAMERTAG-R007>-R007
// <GAME-PLAYER-GAMERTAG-R008>-R008

const MIN_NAME_LENGTH = 3;
const MAX_NAME_LENGTH = 16;
const ALLOWED_PATTERN = /^[a-zA-Z0-9_]+$/;

const registeredNames: Map<string, string> = new Map();
const nameToId: Map<string, string> = new Map();

const PROHIBITED_WORDS: string[] = [
  'admin', 'moderator', 'staff', 'system',
  'error', 'null', 'undefined', 'root',
];

const namePrefixes: string[] = [
  'Shadow', 'Storm', 'Blaze', 'Frost', 'Iron',
  'Shadow', 'Swift', 'Dark', 'Light', 'Night',
  'Star', 'Moon', 'Sky', 'Thunder', 'Phoenix',
  'Wolf', 'Eagle', 'Serpent', 'Dragon', 'Bear',
];

const nameSuffixes: string[] = [
  'Blade', 'Walker', 'Slayer', 'Hunter', 'Knight',
  'Striker', 'Runner', 'Guardian', 'Sentinel', 'Warden',
  'Master', 'Lord', 'King', 'Queen', 'Prince',
  'Fox', 'Cat', 'Hawk', 'Cobra', 'Lynx',
];

export function checkNameAvailability(name: string): boolean {
  if (!validateLength(name)) return false;
  if (!validateFormat(name)) return false;
  if (isProhibited(name)) return false;
  return !nameToId.has(normalizeName(name));
}

export function registerName(playerId: string, name: string): boolean {
  if (!validateLength(name)) return false;
  if (!validateFormat(name)) return false;
  if (isProhibited(name)) return false;

  const normalized = normalizeName(name);
  if (nameToId.has(normalized)) {
    const existingId = nameToId.get(normalized)!;
    if (existingId !== playerId) return false;
    return true;
  }

  nameToId.set(normalized, playerId);
  registeredNames.set(playerId, name);
  return true;
}

export function suggestNames(takenName: string): string[] {
  const suggestions: string[] = [];
  for (const prefix of namePrefixes) {
    for (const suffix of nameSuffixes) {
      const candidate = prefix + suffix;
      if (candidate.length <= MAX_NAME_LENGTH && !nameToId.has(normalizeName(candidate))) {
        suggestions.push(candidate);
        if (suggestions.length >= 10) return suggestions;
      }
    }
  }
  return suggestions;
}

export function formatDisplayName(name: string): string {
  return name;
}

export function changeName(playerId: string, newName: string): boolean {
  if (!registeredNames.has(playerId)) return false;
  if (!validateLength(newName)) return false;
  if (!validateFormat(newName)) return false;
  if (isProhibited(newName)) return false;

  const oldName = registeredNames.get(playerId)!;
  nameToId.delete(normalizeName(oldName));

  const normalized = normalizeName(newName);
  if (nameToId.has(normalized)) return false;

  nameToId.set(normalized, playerId);
  registeredNames.set(playerId, newName);
  return true;
}

export function validateNameContent(name: string): string[] {
  const issues: string[] = [];
  if (name.length < MIN_NAME_LENGTH) {
    issues.push('Name is too short');
  }
  if (name.length > MAX_NAME_LENGTH) {
    issues.push('Name is too long');
  }
  if (!validateFormat(name)) {
    issues.push('Name contains invalid characters');
  }
  if (isProhibited(name)) {
    issues.push('Name contains prohibited words');
  }
  return issues;
}

export function enforceNamePolicy(name: string): boolean {
  return validateLength(name) && validateFormat(name) && !isProhibited(name);
}

export function resolveNameConflict(name: string, currentPlayerId: string): string {
  const normalized = normalizeName(name);
  if (!nameToId.has(normalized)) {
    return name;
  }
  const existingId = nameToId.get(normalized)!;
  if (existingId === currentPlayerId) {
    return name;
  }
  for (let i = 1; i <= 999; i++) {
    const candidate = `${name}_${i}`;
    if (!nameToId.has(normalizeName(candidate))) {
      return candidate;
    }
  }
  return name;
}

function normalizeName(name: string): string {
  return name.toLowerCase().trim();
}

function validateLength(name: string): boolean {
  return name.length >= MIN_NAME_LENGTH && name.length <= MAX_NAME_LENGTH;
}

function validateFormat(name: string): boolean {
  return ALLOWED_PATTERN.test(name);
}

function isProhibited(name: string): boolean {
  const lower = name.toLowerCase();
  return PROHIBITED_WORDS.some((word) => lower.includes(word));
}
