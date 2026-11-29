// GAME-WEAPONS-KILLFEED-TEXT-R001
// GAME-WEAPONS-KILLFEED-TEXT-R002
// GAME-WEAPONS-KILLFEED-TEXT-R003

import type { KillfeedKillType, KillfeedEntry } from '../types.js';

/** Killfeed text configurations per kill type */
const killfeedTexts: Record<string, string> = {
  default: '{attacker} eliminated {victim}',
  headshot: '{attacker} headshotted {victim}',
  melee: '{attacker} stabbed {victim}',
  explosion: '{attacker} blew up {victim}',
  arrow: '{attacker} arrowed {victim}',
};

/** Killfeed icons per kill type */
const killfeedIcons: Record<string, string> = {
  default: 'gun',
  headshot: 'skull',
  melee: 'knife',
  explosion: 'bomb',
  arrow: 'arrow',
};

/** Killfeed colors per kill type */
const killfeedColors: Record<string, string> = {
  normal: '#FFFFFF',
  headshot: '#FF0000',
  melee: '#FF8000',
  explosion: '#FFFF00',
  arrow: '#00FF00',
  friendly: '#00FF00',
  enemy: '#FF0000',
  suicide: '#FF8000',
  misc: '#808080',
};

/**
 * Sets custom text for a kill type.
 * @param killType - The kill type
 * @param text - The custom text template
 */
export function setKillfeedText(killType: string, text: string): void {
  killfeedTexts[killType] = text;
}

/**
 * Gets the killfeed text for a kill type.
 * @param killType - The kill type
 * @param attacker - Attacker name
 * @param victim - Victim name
 * @returns Formatted killfeed text
 */
export function getKillfeedText(
  killType: string,
  attacker: string,
  victim: string,
): string {
  const template = killfeedTexts[killType] ?? killfeedTexts.default;
  return template.replace('{attacker}', attacker).replace('{victim}', victim);
}

/**
 * Shows an icon next to the killfeed entry.
 * @param killType - The kill type
 * @returns Icon name
 */
export function getKillfeedIcon(killType: string): string {
  return killfeedIcons[killType] ?? killfeedIcons.default;
}

/**
 * Colors the killfeed entry by kill type.
 * @param killType - The kill type
 * @returns Color hex string
 */
export function getKillfeedColor(killType: string): string {
  return killfeedColors[killType] ?? killfeedColors.normal;
}

/**
 * Generates a complete killfeed entry.
 * @param attacker - Attacker identifier
 * @param victim - Victim identifier
 * @param weaponType - Weapon type used
 * @param killType - Kill type
 * @param isHeadshot - Whether it was a headshot
 * @returns Killfeed entry
 */
export function generateKillfeedEntry(
  attacker: string,
  victim: string,
  weaponType: string,
  killType: KillfeedKillType,
  isHeadshot: boolean,
): KillfeedEntry {
  const killTypeKey = isHeadshot ? 'headshot' : killType;
  const text = getKillfeedText(killTypeKey, attacker, victim);
  const icon = getKillfeedIcon(killTypeKey);
  const color = getKillfeedColor(killTypeKey);

  return {
    id: `${attacker}-${victim}-${Date.now()}`,
    attacker,
    victim,
    weaponType,
    killType,
    isHeadshot,
    text,
    icon,
    color,
    createdAt: Date.now(),
    expiresAt: Date.now() + 5000, // 5 second display
  };
}
