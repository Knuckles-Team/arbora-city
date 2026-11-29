// GAME-WEAPONS-ATTACHMENTS-R001

import type { AttachmentDef, AttachmentSlot, WeaponType } from '../types.js';

/**
 * Defines an attachment type with stats modification and compatible slots.
 */
export interface AttachmentRegistry {
  get(id: string): AttachmentDef | undefined;
  getAll(): AttachmentDef[];
  getBySlot(slot: AttachmentSlot): AttachmentDef[];
  getByWeaponType(weaponType: WeaponType): AttachmentDef[];
}

/**
 * Attachment definitions for all attachment types.
 */
const attachmentRegistry: Map<string, AttachmentDef> = new Map();

/**
 * Registers an attachment definition.
 */
export function registerAttachment(attachment: AttachmentDef): void {
  attachmentRegistry.set(attachment.id, attachment);
}

/**
 * Gets an attachment by ID.
 */
export function getAttachment(id: string): AttachmentDef | undefined {
  return attachmentRegistry.get(id);
}

/**
 * Gets all registered attachments.
 */
export function getAllAttachments(): AttachmentDef[] {
  return Array.from(attachmentRegistry.values());
}

/**
 * Gets attachments compatible with a specific slot.
 */
export function getAttachmentsBySlot(slot: AttachmentSlot): AttachmentDef[] {
  return Array.from(attachmentRegistry.values()).filter(
    (a) => a.slot === slot,
  );
}

/**
 * Gets attachments compatible with a specific weapon type.
 */
export function getAttachmentsByWeaponType(weaponType: WeaponType): AttachmentDef[] {
  return Array.from(attachmentRegistry.values()).filter(
    (a) => a.weaponTypes.includes(weaponType),
  );
}

/**
 * Pre-registers default attachment definitions.
 */
export function registerDefaultAttachments(): void {
  const defaults: AttachmentDef[] = [
    {
      id: 'att-laser-pistol',
      name: 'Pistol Laser',
      slot: 'laser',
      weaponTypes: ['pistol'],
      modifiers: { accuracy: 0.15 },
      description: 'Improves pistol accuracy.',
    },
    {
      id: 'att-grip-pistol',
      name: 'Pistol Grip',
      slot: 'grip',
      weaponTypes: ['pistol'],
      modifiers: { recoil: -0.2 },
      description: 'Reduces pistol recoil.',
    },
    {
      id: 'att-silencer-pistol',
      name: 'Pistol Suppressor',
      slot: 'muzzle',
      weaponTypes: ['pistol'],
      modifiers: { sound: -0.5 },
      description: 'Reduces pistol sound.',
    },
    {
      id: 'att-mag-pistol',
      name: 'Pistol Extended Magazine',
      slot: 'magazine',
      weaponTypes: ['pistol'],
      modifiers: { magazineCapacity: 0.25 },
      description: 'Increases pistol magazine capacity.',
    },
    {
      id: 'att-scope-rifle',
      name: 'Rifle Scope',
      slot: 'scope',
      weaponTypes: ['rifle', 'sniper'],
      modifiers: { accuracy: 0.2, range: 0.15 },
      description: 'Improves rifle long-range accuracy.',
    },
    {
      id: 'att-barrel-rifle',
      name: 'Rifle Barrel',
      slot: 'barrel',
      weaponTypes: ['rifle', 'smg'],
      modifiers: { damage: 0.1, range: 0.1 },
      description: 'Changes rifle damage and range.',
    },
    {
      id: 'att-bipod-rifle',
      name: 'Rifle Bipod',
      slot: 'underbarrel',
      weaponTypes: ['rifle'],
      modifiers: { recoil: -0.4 },
      description: 'Stabilizes the rifle while prone.',
    },
    {
      id: 'att-mag-rifle',
      name: 'Rifle Extended Magazine',
      slot: 'magazine',
      weaponTypes: ['rifle', 'smg'],
      modifiers: { magazineCapacity: 0.25 },
      description: 'Increases rifle magazine capacity.',
    },
    {
      id: 'att-choke-shotgun',
      name: 'Shotgun Choke',
      slot: 'muzzle',
      weaponTypes: ['shotgun'],
      modifiers: { spread: -0.3 },
      description: 'Reduces shotgun pellet spread.',
    },
    {
      id: 'att-barrel-shotgun',
      name: 'Extended Barrel',
      slot: 'barrel',
      weaponTypes: ['shotgun'],
      modifiers: { range: 0.15 },
      description: 'Improves shotgun range.',
    },
    {
      id: 'att-stock-shotgun',
      name: 'Shotgun Stock',
      slot: 'stock',
      weaponTypes: ['shotgun'],
      modifiers: { recoil: -0.15, mobility: 0.05 },
      description: 'Improves shotgun handling.',
    },
    {
      id: 'att-sight-smg',
      name: 'SMG Sight',
      slot: 'sight',
      weaponTypes: ['smg'],
      modifiers: { accuracy: 0.12 },
      description: 'Improves SMG aim.',
    },
    {
      id: 'att-stock-smg',
      name: 'SMG Stock',
      slot: 'stock',
      weaponTypes: ['smg'],
      modifiers: { recoil: -0.15 },
      description: 'Improves SMG stability.',
    },
    {
      id: 'att-mag-smg',
      name: 'SMG Extended Magazine',
      slot: 'magazine',
      weaponTypes: ['smg'],
      modifiers: { magazineCapacity: 0.3 },
      description: 'Increases SMG magazine capacity.',
    },
    {
      id: 'att-scopesniper',
      name: 'Sniper Optical Scope',
      slot: 'scope',
      weaponTypes: ['sniper'],
      modifiers: { accuracy: 0.3, range: 0.2 },
      description: 'High-power optical scope for snipers.',
    },
  ];

  for (const def of defaults) {
    registerAttachment(def);
  }
}

/**
 * AttachmentEngine class providing attachment registry operations.
 */
export class AttachmentEngine {
  /**
   * Registers an attachment.
   */
  register(def: AttachmentDef): void {
    registerAttachment(def);
  }

  /**
   * Gets an attachment by ID.
   */
  get(id: string): AttachmentDef | undefined {
    return getAttachment(id);
  }

  /**
   * Gets all attachments.
   */
  getAll(): AttachmentDef[] {
    return getAllAttachments();
  }

  /**
   * Gets attachments for a specific slot.
   */
  getBySlot(slot: AttachmentSlot): AttachmentDef[] {
    return getAttachmentsBySlot(slot);
  }

  /**
   * Gets attachments for a specific weapon type.
   */
  getByWeaponType(type: WeaponType): AttachmentDef[] {
    return getAttachmentsByWeaponType(type);
  }
}
