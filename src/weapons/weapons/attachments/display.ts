// GAME-WEAPONS-ATTACHMENTS-R006

import type { AttachmentDef, WeaponRarity } from '../types.js';
import { getAttachment } from './define.js';

/** Rarity color mapping for display */
const RARITY_COLORS: Record<WeaponRarity, string> = {
  common: '#FFFFFF',
  uncommon: '#1EFF00',
  rare: '#0070FF',
  epic: '#A335EE',
  legendary: '#FF8000',
};

/**
 * Gets display information for an attachment.
 * @param attachmentId - The attachment ID
 * @returns Display info or null if not found
 */
export function getAttachmentDisplayInfo(
  attachmentId: string,
): {
  name: string;
  description: string;
  rarityColor: string;
  modifiers: Record<string, number>;
} | null {
  const attachment = getAttachment(attachmentId);
  if (!attachment) return null;

  return {
    name: attachment.name,
    description: attachment.description,
    rarityColor: RARITY_COLORS[attachment.rarity ?? 'common'],
    modifiers: { ...attachment.modifiers },
  };
}
