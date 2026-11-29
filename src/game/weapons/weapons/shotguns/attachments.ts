// GAME-WEAPONS-SHOTGUNS-R005
// GAME-WEAPONS-SHOTGUNS-R006
// GAME-WEAPONS-SHOTGUNS-R008

import type { WeaponInstance, WeaponAttachment } from '../types.js';

/** Default shotgun attachments */
export const SHOTGUN_ATTACHMENTS: Record<string, WeaponAttachment> = {
  choke: {
    id: 'shotgun_choke',
    name: 'Finger Choke',
    type: 'choke',
    slot: 'choke',
    modifications: {
      spreadReduction: 4.0,
      rangeBonus: 5,
    },
    compatibleWeapons: ['shotgun'],
  },
  extendedBarrel: {
    id: 'shotgun_extended_barrel',
    name: 'Extended Barrel',
    type: 'barrel',
    slot: 'barrel',
    modifications: {
      rangeBonus: 8,
      damageMultiplier: 1.05,
    },
    compatibleWeapons: ['shotgun'],
  },
  stock: {
    id: 'shotgun_stock',
    name: 'Pistol Grip Stock',
    type: 'stock',
    slot: 'stock',
    modifications: {
      recoilMultiplier: 0.7,
      moveSpeedPenalty: -0.02,
      stabilityBonus: 0.15,
    },
    compatibleWeapons: ['shotgun'],
  },
  extendedMag: {
    id: 'shotgun_extended_tube',
    name: 'Extended Magazine Tube',
    type: 'magazine',
    slot: 'magazine',
    modifications: {
      magazineBonus: 2,
    },
    compatibleWeapons: ['shotgun'],
  },
};

/** Attach a choke to a shotgun (reduces pellet spread) */
export function equipChoke(shotgun: WeaponInstance): boolean {
  return equipAttachment(shotgun, SHOTGUN_ATTACHMENTS.choke);
}

/** Attach an extended barrel to a shotgun */
export function equipExtendedBarrel(shotgun: WeaponInstance): boolean {
  return equipAttachment(shotgun, SHOTGUN_ATTACHMENTS.extendedBarrel);
}

/** Attach a stock to a shotgun */
export function equipStock(shotgun: WeaponInstance): boolean {
  return equipAttachment(shotgun, SHOTGUN_ATTACHMENTS.stock);
}

/** Attach an extended magazine tube to a shotgun */
export function equipExtendedMagazine(shotgun: WeaponInstance): boolean {
  return equipAttachment(shotgun, SHOTGUN_ATTACHMENTS.extendedMag);
}

/** Internal: equip an attachment */
function equipAttachment(shotgun: WeaponInstance, attachment: WeaponAttachment): boolean {
  if (!attachment.compatibleWeapons.includes(shotgun.definition.category)) {
    return false;
  }
  shotgun.attachments[attachment.slot] = attachment;
  return true;
}
