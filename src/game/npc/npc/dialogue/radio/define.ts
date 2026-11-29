// GAME-NPC-DIALOGUE-RADIO-R001

/**
 * Define a radio type with frequency and range.
 * GAME-NPC-DIALOGUE-RADIO-R001
 */

export interface RadioType {
  id: string;
  name: string;
  frequency: number;     // MHz
  range: number;         // meters
  encryption: boolean;
  staticLevel: number;   // 0-1
  enabled: boolean;
}

const radioTypes: RadioType[] = [];
let radioIdCounter = 0;

/**
 * Define a radio type with frequency and range.
 * GAME-NPC-DIALOGUE-RADIO-R001
 */
export function defineRadioType(
  name: string,
  frequency: number,
  range: number,
  encryption: boolean = false,
  staticLevel: number = 0.1
): RadioType {
  const id = `radio-${++radioIdCounter}`;
  const radioType: RadioType = {
    id,
    name,
    frequency,
    range,
    encryption,
    staticLevel,
    enabled: true,
  };
  radioTypes.push(radioType);
  return radioType;
}

export function getRadioType(id: string): RadioType | undefined {
  return radioTypes.find(r => r.id === id);
}

export function getAllRadioTypes(): RadioType[] {
  return radioTypes.filter(r => r.enabled);
}

export function getRadioByFrequency(frequency: number): RadioType | undefined {
  return radioTypes.find(r => r.frequency === frequency);
}
