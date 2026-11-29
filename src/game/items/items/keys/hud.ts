// GAME-ITEMS-KEYS-R006 — Display key on HUD
// spec: GAME-ITEMS-KEYS-R006

export interface KeyHudDisplay {
  keyId: string;
  keyName: string;
  iconUrl: string;
  durability: number;
  maxDurability: number;
  isMasterKey: boolean;
  visible: boolean;
  lockedDoors: number;
}

/**
 * Build the HUD display for a key item.
 */
export function buildKeyHud(
  keyDefinitionId: string,
  keyName: string,
  durability: number,
  maxDurability: number,
  isMasterKey: boolean,
  lockedDoorCount: number,
): KeyHudDisplay {
  return {
    keyId: keyDefinitionId,
    keyName,
    iconUrl: `icons/keys/${keyDefinitionId}.png`,
    durability,
    maxDurability,
    isMasterKey,
    visible: true,
    lockedDoors: lockedDoorCount,
  };
}

/** Check if the key is about to break (durability <= 20% of max). */
export function isKeyFragile(durability: number, maxDurability: number): boolean {
  return maxDurability > 0 && durability <= maxDurability * 0.2;
}

/** Format key info text for HUD: "Door Key (5/10)". */
export function formatKeyText(keyHud: KeyHudDisplay): string {
  const master = keyHud.isMasterKey ? ' [MASTER]' : '';
  return `${keyHud.keyName}${master} (${keyHud.durability}/${keyHud.maxDurability})`;
}

/** Toggle key HUD visibility. */
export function toggleKeyHud(hud: KeyHudDisplay, visible: boolean): KeyHudDisplay {
  return { ...hud, visible };
}
