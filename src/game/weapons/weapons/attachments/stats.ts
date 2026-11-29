// GAME-WEAPONS-ATTACHMENTS-R005

import type { WeaponDef, AttachmentModifier } from '../types.js';
import { getActiveAttachments } from './equip.js';
import { getAttachment } from './define.js';

/**
 * Applies attachment stat modifications to a weapon.
 * Modifies the weapon's stats by summing all active attachment modifiers.
 * @param baseWeaponDef - The base weapon definition
 * @param weaponId - The weapon instance ID
 * @returns Modified stats including all attachment effects
 */
export function applyAttachmentModifiers(
  _baseWeaponDef: WeaponDef,
  weaponId: string,
): AttachmentModifier {
  const activeSlots = getActiveAttachments(weaponId);
  const modifiers: AttachmentModifier = {};

  for (const [, attachmentId] of activeSlots) {
    const attachment = getAttachment(attachmentId);
    if (attachment && attachment.modifiers) {
      for (const [key, value] of Object.entries(attachment.modifiers)) {
        if (key in modifiers) {
          modifiers[key as keyof AttachmentModifier] = (
            modifiers[key as keyof AttachmentModifier] ?? 0
          ) + value;
        } else {
          (modifiers as Record<string, number>)[key] = value;
        }
      }
    }
  }

  return modifiers;
}

/**
 * Gets the effective stats of a weapon including all attachments.
 * @param baseWeaponDef - The base weapon definition
 * @param weaponId - The weapon instance ID
 * @returns Effective stats with attachments applied
 */
export function getEffectiveStats(baseWeaponDef: WeaponDef, weaponId: string): {
  damage: number;
  fireRate: number;
  magazineCapacity: number;
  reloadSpeed: number;
  recoil: number;
  accuracy: number;
  range: number;
  mobility: number;
  sound: number;
} {
  const mods: Record<string, number> = applyAttachmentModifiers(
    baseWeaponDef,
    weaponId,
  ) as Record<string, number>;

  const magMultiplier = mods.magazineCapacity ? 1 + mods.magazineCapacity : 1;
  const recoilMod = mods.recoil ? 1 + mods.recoil : 1;
  const accuracyMod = mods.accuracy ? 1 + mods.accuracy : 1;
  const rangeMod = mods.range ? 1 + mods.range : 1;
  const mobilityMod = mods.mobility ? 1 + mods.mobility : 1;
  const soundMod = mods.sound ? 1 + mods.sound : 1;
  const damageMod = mods.damage ? 1 + mods.damage : 1;
  const fireRateMod = mods.fireRate ? 1 + mods.fireRate : 1;
  const reloadMod = mods.reloadSpeed ? 1 - mods.reloadSpeed : 1;

  return {
    damage: Math.round(baseWeaponDef.damage * damageMod),
    fireRate: Math.round(baseWeaponDef.fireRate * fireRateMod * 100) / 100,
    magazineCapacity: Math.round(baseWeaponDef.magazineCapacity * magMultiplier),
    reloadSpeed: Math.round(baseWeaponDef.reloadTime * reloadMod * 100) / 100,
    recoil: Math.round(baseWeaponDef.recoil * recoilMod * 100) / 100,
    accuracy: Math.min(1, Math.max(0, baseWeaponDef.accuracy * accuracyMod)),
    range: Math.round(baseWeaponDef.range * rangeMod),
    mobility: Math.min(1, Math.max(0, baseWeaponDef.mobility * mobilityMod)),
    sound: Math.max(0, Math.min(1, baseWeaponDef.soundVolume * soundMod)),
  };
}
