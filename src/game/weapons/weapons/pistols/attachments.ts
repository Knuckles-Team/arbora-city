// GAME-WEAPONS-PISTOLS-R005
// GAME-WEAPONS-PISTOLS-R006
// GAME-WEAPONS-PISTOLS-R007
// GAME-WEAPONS-PISTOLS-R008

import type { WeaponInstance, WeaponAttachment } from '../types.js';

/** Default pistol attachments */
export const PISTOL_ATTACHMENTS: Record<string, WeaponAttachment> = {
  grip: {
    id: 'pistol_grip',
    name: 'Extended Grip',
    type: 'grip',
    slot: 'grip',
    modifications: {
      recoilMultiplier: 0.75,
      stabilityBonus: 0.15,
    },
    compatibleWeapons: ['pistol'],
  },
  laser: {
    id: 'pistol_laser',
    name: 'Red Dot Laser',
    type: 'laser',
    slot: 'sight',
    modifications: {
      spreadReduction: 0.5,
      stabilityBonus: 0.1,
    },
    compatibleWeapons: ['pistol'],
  },
  suppressor: {
    id: 'pistol_suppressor',
    name: 'Silencer',
    type: 'suppressor',
    slot: 'muzzle',
    modifications: {
      damageMultiplier: 0.9,
      soundLevel: -20,
    },
    compatibleWeapons: ['pistol'],
  },
  extendedMag: {
    id: 'pistol_extended_mag',
    name: 'Extended Magazine',
    type: 'magazine',
    slot: 'magazine',
    modifications: {
      magazineBonus: 6,
    },
    compatibleWeapons: ['pistol'],
  },
};

/** Attach a grip to a pistol (reduces recoil) */
export function equipGrip(pistol: WeaponInstance): boolean {
  return equipAttachment(pistol, PISTOL_ATTACHMENTS.grip);
}

/** Attach a laser to a pistol (improves accuracy) */
export function equipLaser(pistol: WeaponInstance): boolean {
  return equipAttachment(pistol, PISTOL_ATTACHMENTS.laser);
}

/** Attach a suppressor to a pistol (reduces sound) */
export function equipSuppressor(pistol: WeaponInstance): boolean {
  return equipAttachment(pistol, PISTOL_ATTACHMENTS.suppressor);
}

/** Attach an extended magazine to a pistol (increases capacity) */
export function equipExtendedMagazine(pistol: WeaponInstance): boolean {
  return equipAttachment(pistol, PISTOL_ATTACHMENTS.extendedMag);
}

/** Internal: equip an attachment to the pistol */
function equipAttachment(pistol: WeaponInstance, attachment: WeaponAttachment): boolean {
  // Check compatibility
  if (!attachment.compatibleWeapons.includes(pistol.definition.category)) {
    return false;
  }

  // Check if slot is already occupied
  const existing = pistol.attachments[attachment.slot];
  if (existing) {
    // Replace existing attachment
    pistol.attachments[attachment.slot] = attachment;
    return true;
  }

  pistol.attachments[attachment.slot] = attachment;
  return true;
}

/** Get effective stats after all attachments */
export function getEffectivePistolStats(pistol: WeaponInstance): Partial<Record<'damage' | 'spread' | 'fireRate' | 'magazineCapacity' | 'reloadTime' | 'range', number>> {
  const stats = { ...pistol.definition.stats };
  const effective: Partial<Record<string, number>> = {};

  for (const attachment of Object.values(pistol.attachments)) {
    const mod = attachment.modifications;
    if (mod.damageMultiplier !== undefined) {
      effective.damage = stats.damage * mod.damageMultiplier;
    }
    if (mod.spreadReduction !== undefined) {
      effective.spread = stats.spread - mod.spreadReduction;
    }
    if (mod.fireRateMultiplier !== undefined) {
      effective.fireRate = stats.fireRate * mod.fireRateMultiplier;
    }
    if (mod.magazineBonus !== undefined) {
      effective.magazineCapacity = stats.magazineCapacity + mod.magazineBonus;
    }
    if (mod.reloadTimeReduction !== undefined) {
      effective.reloadTime = stats.reloadTime - mod.reloadTimeReduction;
    }
    if (mod.rangeBonus !== undefined) {
      effective.range = stats.range + mod.rangeBonus;
    }
  }

  return effective;
}
