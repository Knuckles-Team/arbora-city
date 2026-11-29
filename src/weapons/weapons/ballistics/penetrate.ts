// GAME-WEAPONS-BALLISTICS-R004

import type { WeaponDef } from '../types.js';

export function applyArmorPenetration(weaponDef: WeaponDef, armorLevel: number): number {
  const basePen: Record<string, number> = {
    pistol: 0.3,
    rifle: 0.6,
    shotgun: 0.2,
    smg: 0.35,
    sniper: 0.9,
    bow: 0.15,
  };
  const pen = basePen[weaponDef.type] ?? 0.3;
  return Math.max(0, pen - armorLevel * 0.15);
}

export function calculateArmorDamage(
  baseDamage: number,
  penetration: number,
  armorLevel: number,
): number {
  const armorMitigation = armorLevel * 0.1;
  const penetratedDamage = baseDamage * penetration;
  const remainingArmor = Math.max(0, armorLevel - penetration * 5);
  return penetratedDamage * (1 - remainingArmor * 0.1);
}
