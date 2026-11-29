// GAME-WEAPONS-BOWS-R005
// GAME-WEAPONS-BOWS-R006
// GAME-WEAPONS-BOWS-R007
// GAME-WEAPONS-BOWS-R008
import type { WeaponInstance, WeaponAttachment } from '../types.js';

/** Default bow attachments */
export const BOW_ATTACHMENTS: Record<string, WeaponAttachment> = {
  sight: {
    id: 'bow_sight',
    name: 'Bow Sight',
    type: 'sight',
    slot: 'scope',
    modifications: {
      spreadReduction: 0.5,
      rangeBonus: 15,
      stabilityBonus: 0.1,
    },
    compatibleWeapons: ['bow'],
  },
  grip: {
    id: 'bow_grip',
    name: 'Branch Grip',
    type: 'grip',
    slot: 'grip',
    modifications: {
      recoilMultiplier: 0.6,
      stabilityBonus: 0.2,
      moveSpeedPenalty: -0.03,
    },
    compatibleWeapons: ['bow'],
  },
  string: {
    id: 'bow_string',
    name: 'Reinforced String',
    type: 'barrel',
    slot: 'barrel',
    modifications: {
      damageMultiplier: 1.1,
      moveSpeedPenalty: -0.05,
    },
    compatibleWeapons: ['bow'],
  },
  stabilizer: {
    id: 'bow_stabilizer',
    name: 'Quiver Stabilizer',
    type: 'stock',
    slot: 'stock',
    modifications: {
      spreadReduction: 0.3,
      stabilityBonus: 0.3,
    },
    compatibleWeapons: ['bow'],
  },
};

/** Attach a bow sight */
export function attachBowSight(bow: WeaponInstance): boolean {
  return equipAttachment(bow, BOW_ATTACHMENTS.sight);
}

/** Attach a grip to a bow */
export function attachBowGrip(bow: WeaponInstance): boolean {
  return equipAttachment(bow, BOW_ATTACHMENTS.grip);
}

/** Attach a reinforced string to a bow */
export function attachBowString(bow: WeaponInstance): boolean {
  return equipAttachment(bow, BOW_ATTACHMENTS.string);
}

/** Attach a stabilizer to a bow */
export function attachBowStabilizer(bow: WeaponInstance): boolean {
  return equipAttachment(bow, BOW_ATTACHMENTS.stabilizer);
}

/** Internal: equip an attachment */
function equipAttachment(bow: WeaponInstance, attachment: WeaponAttachment): boolean {
  if (!attachment.compatibleWeapons.includes(bow.definition.category)) {
    return false;
  }
  bow.attachments[attachment.slot] = attachment;
  return true;
}
