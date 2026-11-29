// <GAME-PLAYER-EQUIPMENT-R001>-R001
// <GAME-PLAYER-EQUIPMENT-R002>-R002
// <GAME-PLAYER-EQUIPMENT-R003>-R003
// <GAME-PLAYER-EQUIPMENT-R004>-R004
// <GAME-PLAYER-EQUIPMENT-R005>-R005
// <GAME-PLAYER-EQUIPMENT-R006>-R006
// <GAME-PLAYER-EQUIPMENT-R007>-R007
// <GAME-PLAYER-EQUIPMENT-R008>-R008

import { EquipmentSlotType, ItemId, LoadoutPreset } from './types.js';

const SLOT_TYPES: EquipmentSlotType[] = [
  'head', 'neck', 'chest', 'hands', 'legs', 'feet',
  'weapon', 'offHand', 'back', 'ring',
];

const MAX_PRESETS = 10;
const WEAPON_COMPATIBLE_SLOTS: EquipmentSlotType[] = ['weapon', 'offHand'];

const presets: Map<string, LoadoutPreset> = new Map();

export function getSlotTypes(): EquipmentSlotType[] {
  return [...SLOT_TYPES];
}

export function assignItem(
  playerId: string,
  slotType: EquipmentSlotType,
  itemId: ItemId,
): boolean {
  if (!SLOT_TYPES.includes(slotType)) return false;
  if (isCompatible(itemId, slotType)) return false;
  if (!presets.has(playerId)) {
    presets.set(playerId, { id: playerId, name: 'Default', equipment: {} });
  }
  const preset = presets.get(playerId)!;
  preset.equipment[slotType] = itemId;
  return true;
}

export function isCompatible(itemId: ItemId, slotType: EquipmentSlotType): boolean {
  if (slotType === 'weapon' || slotType === 'offHand') {
    return !itemId.startsWith('armor-');
  }
  return !itemId.startsWith('weapon-') && !itemId.startsWith('ammo-');
}

export function createPreset(playerId: string, name: string): LoadoutPreset {
  const existing = presets.get(playerId);
  if (existing && Object.keys(existing.equipment).length >= MAX_PRESETS) {
    return existing;
  }

  const preset: LoadoutPreset = {
    id: `${playerId}-preset-${presets.size}`,
    name,
    equipment: existing ? { ...existing.equipment } : {},
  };
  presets.set(`${playerId}-${preset.id}`, preset);
  return preset;
}

export function switchPreset(playerId: string, presetId: string): LoadoutPreset | null {
  for (const preset of presets.values()) {
    if (preset.id === presetId) {
      return preset;
    }
  }
  return null;
}

export function getPreset(playerId: string, presetId: string): LoadoutPreset | null {
  const key = `${playerId}-${presetId}`;
  return presets.get(key) ?? null;
}

export function renamePreset(playerId: string, presetId: string, newName: string): LoadoutPreset | null {
  for (const preset of presets.values()) {
    if (preset.id === presetId) {
      preset.name = newName;
      return preset;
    }
  }
  return null;
}

export function deletePreset(playerId: string, presetId: string): boolean {
  const key = `${playerId}-${presetId}`;
  return presets.delete(key);
}

export function validateCompatibility(playerId: string): boolean {
  const preset = findPreset(playerId);
  if (!preset) return false;
  for (const [slot, itemId] of Object.entries(preset.equipment)) {
    if (!isCompatible(itemId, slot as EquipmentSlotType)) {
      return false;
    }
  }
  return true;
}

export function copyEquipment(playerId: string, fromPresetId: string, toSlot: EquipmentSlotType): boolean {
  const fromPreset = findPresetBySuffix(playerId, fromPresetId);
  if (!fromPreset) return false;
  const itemId = fromPreset.equipment[toSlot];
  if (!itemId) return false;
  assignItem(playerId, toSlot, itemId);
  return true;
}

function findPreset(playerId: string): LoadoutPreset | null {
  for (const preset of presets.values()) {
    if (preset.id === playerId) return preset;
    if (preset.id.startsWith(`${playerId}-preset-`)) return preset;
  }
  return null;
}

function findPresetBySuffix(playerId: string, suffix: string): LoadoutPreset | null {
  for (const preset of presets.values()) {
    if (preset.id.endsWith(suffix)) return preset;
  }
  return null;
}
