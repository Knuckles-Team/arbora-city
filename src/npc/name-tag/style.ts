// GAME-NPC-NAME-TAG-R003

/**
 * Name tag style customization.
 * GAME-NPC-NAME-TAG-R003
 */

import type { NpcId } from '../base-types.js';
import { getNameTagStyle, renderNameTag } from './render.js';

export interface CustomizedNameTagStyle {
  fontSize: number;
  color: string;
  backgroundColor: string;
  borderColor: string;
  opacity: number;
  showFaction: boolean;
  showHealth: boolean;
  fontVariant?: string;
}

const customStyles = new Map<NpcId, CustomizedNameTagStyle>();

export function clearAllCustomStyles(): void {
  customStyles.clear();
}

const factionColors: Record<string, string> = {
  guard: '#4a90d9',
  civilian: '#7cb342',
  enemy: '#d32f2f',
  merchant: '#f5a623',
  default: '#ffffff',
};

/**
 * Customize the name tag visual style.
 * GAME-NPC-NAME-TAG-R003
 */
export function customizeNameTag(
  npcId: NpcId,
  overrides: Partial<CustomizedNameTagStyle>
): void {
  const current = customStyles.get(npcId) || {
    fontSize: 14,
    color: '#ffffff',
    backgroundColor: '#00000080',
    borderColor: '#ffffff40',
    opacity: 1,
    showFaction: false,
    showHealth: false,
  };
  customStyles.set(npcId, { ...current, ...overrides });
}

export function getCustomizedStyle(npcId: NpcId): CustomizedNameTagStyle {
  return customStyles.get(npcId) || {
    fontSize: 14,
    color: '#ffffff',
    backgroundColor: '#00000080',
    borderColor: '#ffffff40',
    opacity: 1,
    showFaction: false,
    showHealth: false,
  };
}

export function getColorForFaction(factionId: string): string {
  return factionColors[factionId] || factionColors.default;
}

export function applyStyle(
  npcId: NpcId,
  name: string,
  factionId: string
): { text: string; color: string; factionLabel?: string } {
  const custom = customStyles.get(npcId);
  let color = custom?.color || '#ffffff';

  if (custom?.showFaction && factionId) {
    const factionColor = getColorForFaction(factionId);
    color = factionColor;
  }

  return {
    text: name,
    color,
    factionLabel: custom?.showFaction ? `[${factionId || 'unknown'}]` : undefined,
  };
}

/**
 * Clear all name tag style data (for testing).
 */
export function clearAllNameTagStyles(): void {
  customStyles.clear();
}
