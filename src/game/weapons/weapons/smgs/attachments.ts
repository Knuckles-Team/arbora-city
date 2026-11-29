// GAME-WEAPONS-SMGS-R005
// GAME-WEAPONS-SMGS-R006
// GAME-WEAPONS-SMGS-R007
// GAME-WEAPONS-SMGS-R008

import type { WeaponInstance, WeaponAttachment } from '../types.js';

/** Default SMG attachments */
export const SMG_ATTACHMENTS: Record<string, WeaponAttachment> = [
  {
    id: 'smg_extended_barrel',
    name: 'Extended Barrel',
    type: 'barrel',
    slot: 'barrel',
    modifications: {
      damageMultiplier: 1.05,
      rangeBonus: 10,
    },
    compatibleWeapons: ['smg'],
  },
  {
    id: 'smh_scope',
    name: 'Red Dot Sight',
    type: 'sight',
    slot: 'sight',
    modifications: {
      spreadReduction: 0.8,
      stabilityBonus: 0.1,
    },
    compatibleWeapons: ['smg'],
  },
  {
    id: 'smg_stock',
    name: 'Tactical Stock',
    type: 'stock',
    slot: 'stock',
    modifications: {
      recoilMultiplier: 0.65,
      stabilityBonus: 0.2,
      moveSpeedPenalty: -0.01,
    },
    compatibleWeapons: ['smg'],
  },
  {
    id: 'smg_extended_mag',
    name: 'Extended Magazine',
    type: 'magazine',
    slot: 'magazine',
    modifications: {
      magazineBonus: 15,
    },
    compatibleWeapons: ['smg'],
  },
].reduce((acc, attachment) => {
  acc[attachment.id] = attachment;
  return acc;
}, {} as Record<string, WeaponAttachment>);

/** Attach extended barrel to SMG */
export function equipExtendedBarrel(smg: WeaponInstance): boolean {
  return equipAttachment(smg, SMG_ATTACHMENTS[0]);
}

/** Attach red dot sight to SMG */
export function equipSight(smg: WeaponInstance): boolean {
  return equipAttachment(smg, SMG_ATTACHMENTS[1]);
}

/** Attach tactical stock to SMG */
export function equipStock(smg: WeaponInstance): boolean {
  return equipAttachment(smg, SMG_ATTACHMENTS[2]);
}

/** Attach extended magazine to SMG */
export function equipExtendedMagazine(smg: WeaponInstance): boolean {
  return equipAttachment(smg, SMG_ATTACHMENTS[3]);
}

/** Internal: equip an attachment */
function equipAttachment(smg: WeaponInstance, attachment: WeaponAttachment): boolean {
  if (!attachment.compatibleWeapons.includes(smg.definition.category)) {
    return false;
  }
  smg.attachments[attachment.slot] = attachment;
  return true;
}
