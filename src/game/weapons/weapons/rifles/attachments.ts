// GAME-WEAPONS-RIFLES-R005
// GAME-WEAPONS-RIFLES-R006
// GAME-WEAPONS-RIFLES-R007
// GAME-WEAPONS-RIFLES-R008

import type { WeaponInstance, WeaponAttachment } from '../types.js';

/** Default rifle attachments */
export const RIFLE_ATTACHMENTS: Record<string, WeaponAttachment> = {
  extendedBarrel: {
    id: 'rifle_extended_barrel',
    name: 'Extended Barrel',
    type: 'barrel',
    slot: 'barrel',
    modifications: {
      damageMultiplier: 1.1,
      rangeBonus: 20,
    },
    compatibleWeapons: ['rifle'],
  },
  scope: {
    id: 'rifle_scope',
    name: 'Optical Scope',
    type: 'scope',
    slot: 'scope',
    modifications: {
      spreadReduction: 0.6,
      rangeBonus: 30,
      stabilityBonus: 0.2,
    },
    compatibleWeapons: ['rifle'],
  },
  bipod: {
    id: 'rifle_bipod',
    name: 'Bipod',
    type: 'bipod',
    slot: 'bipod',
    modifications: {
      recoilMultiplier: 0.5,
      stabilityBonus: 0.3,
    },
    compatibleWeapons: ['rifle'],
  },
  extendedMag: {
    id: 'rifle_extended_mag',
    name: 'Extended Magazine',
    type: 'magazine',
    slot: 'magazine',
    modifications: {
      magazineBonus: 10,
    },
    compatibleWeapons: ['rifle'],
  },
};

/** Attach an extended barrel to a rifle */
export function equipExtendedBarrel(rifle: WeaponInstance): boolean {
  return equipAttachment(rifle, RIFLE_ATTACHMENTS.extendedBarrel);
}

/** Attach an optical scope to a rifle */
export function equipScope(rifle: WeaponInstance): boolean {
  return equipAttachment(rifle, RIFLE_ATTACHMENTS.scope);
}

/** Attach a bipod to a rifle */
export function equipBipod(rifle: WeaponInstance): boolean {
  return equipAttachment(rifle, RIFLE_ATTACHMENTS.bipod);
}

/** Attach an extended magazine to a rifle */
export function equipExtendedMagazine(rifle: WeaponInstance): boolean {
  return equipAttachment(rifle, RIFLE_ATTACHMENTS.extendedMag);
}

/** Internal: equip an attachment to the rifle */
function equipAttachment(rifle: WeaponInstance, attachment: WeaponAttachment): boolean {
  if (!attachment.compatibleWeapons.includes(rifle.definition.category)) {
    return false;
  }

  rifle.attachments[attachment.slot] = attachment;
  return true;
}

/** Get effective stats after all attachments */
export function getEffectiveRifleStats(rifle: WeaponInstance): Partial<Record<string, number>> {
  const stats = rifle.definition.stats;
  const effective: Partial<Record<string, number>> = {};

  for (const attachment of Object.values(rifle.attachments)) {
    const mod = attachment.modifications;
    if (mod.damageMultiplier !== undefined) effective.damage = stats.damage * mod.damageMultiplier;
    if (mod.spreadReduction !== undefined) effective.spread = stats.spread - mod.spreadReduction;
    if (mod.fireRateMultiplier !== undefined) effective.fireRate = stats.fireRate * mod.fireRateMultiplier;
    if (mod.magazineBonus !== undefined) effective.magazineCapacity = stats.magazineCapacity + mod.magazineBonus;
    if (mod.rangeBonus !== undefined) effective.range = stats.range + mod.rangeBonus;
  }

  return effective;
}
