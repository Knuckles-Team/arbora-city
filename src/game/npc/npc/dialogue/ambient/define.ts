// CITY-NPC-R009.1

/**
 * Define ambient dialogue types.
 * CITY-NPC-R009.1
 */

import type { DialogueLine } from '../../base-types.js';

export interface AmbientDialogueType {
  id: string;
  category: string;
  lines: DialogueLine[];
  enabled: boolean;
  triggerCondition: string;
}

const ambientTypes = new Map<string, AmbientDialogueType>();
let dialogueIdCounter = 0;

/**
 * Define an ambient dialogue type.
 * CITY-NPC-R009.1
 */
export function defineAmbientDialogue(
  category: string,
  lines: DialogueLine[]
): AmbientDialogueType {
  const id = `ambient-${++dialogueIdCounter}`;
  const type: AmbientDialogueType = {
    id,
    category,
    lines,
    enabled: true,
    triggerCondition: 'idle',
  };
  ambientTypes.set(id, type);
  return type;
}

export function getAmbientType(id: string): AmbientDialogueType | undefined {
  return ambientTypes.get(id);
}

export function getAllAmbientTypes(): AmbientDialogueType[] {
  return Array.from(ambientTypes.values()).filter(t => t.enabled);
}

export function disableType(id: string): boolean {
  const type = ambientTypes.get(id);
  if (type) {
    type.enabled = false;
    return true;
  }
  return false;
}
