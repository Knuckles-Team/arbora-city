// GAME-WEAPONS-SNIPERS-R008

import type { WeaponInstance, WeaponAttachment } from '../types.js';

/** Default sniper attachments */
export const SNIPER_ATTACHMENTS: Record<string, WeaponAttachment> = [
  {
    id: 'sniper_acg_scope',
    name: 'ACOG Scope',
    type: 'scope',
    slot: 'scope',
    modifications: {
      spreadReduction: 0.05,
      rangeBonus: 50,
      stabilityBonus: 0.25,
    },
    compatibleWeapons: ['sniper'],
  },
  {
    id: 'sniper_heavy_scope',
    name: 'Heavy Scope',
    type: 'scope',
    slot: 'scope',
    modifications: {
      spreadReduction: 0.08,
      rangeBonus: 80,
      stabilityBonus: 0.3,
    },
    compatibleWeapons: ['sniper'],
  },
  {
    id: 'sniper_compensator',
    name: 'Compensator',
    type: 'muzzle',
    slot: 'muzzle',
    modifications: {
      recoilMultiplier: 0.7,
    },
    compatibleWeapons: ['sniper'],
  },
  {
    id: 'sniper_bipod',
    name: 'Sniper Bipod',
    type: 'bipod',
    slot: 'bipod',
    modifications: {
      recoilMultiplier: 0.4,
      stabilityBonus: 0.4,
    },
    compatibleWeapons: ['sniper'],
  },
  {
    id: 'sniper_extended_mag',
    name: 'Extended Magazine',
    type: 'magazine',
    slot: 'magazine',
    modifications: {
      magazineBonus: 5,
    },
    compatibleWeapons: ['sniper'],
  },
].reduce((acc, attachment) => {
  acc[attachment.id] = attachment;
  return acc;
}, {} as Record<string, WeaponAttachment>);

/** Attach an optical scope to a sniper */
export function attachScope(sniper: WeaponInstance): boolean {
  return equipAttachment(sniper, SNIPER_ATTACHMENTS['sniper_acg_scope']);
}

/** Attach a compensator to a sniper */
export function attachCompensator(sniper: WeaponInstance): boolean {
  return equipAttachment(sniper, SNIPER_ATTACHMENTS['sniper_compensator']);
}

/** Attach a bipod to a sniper */
export function attachBipod(sniper: WeaponInstance): boolean {
  return equipAttachment(sniper, SNIPER_ATTACHMENTS['sniper_bipod']);
}

/** Attach an extended magazine to a sniper */
export function attachExtendedMagazine(sniper: WeaponInstance): boolean {
  return equipAttachment(sniper, SNIPER_ATTACHMENTS['sniper_extended_mag']);
}

/** Internal: equip attachment */
function equipAttachment(sniper: WeaponInstance, attachment: WeaponAttachment): boolean {
  if (!attachment.compatibleWeapons.includes(sniper.definition.category)) {
    return false;
  }
  sniper.attachments[attachment.slot] = attachment;
  return true;
}
