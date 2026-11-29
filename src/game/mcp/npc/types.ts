// spec: GAME-MCP-NPC
// MCP NPC type definitions — NPC interaction, dialogue, trade, and state.

import type { JsonValue } from '../core/types.js';

/** NPC states */
export type NPCState = 'idle' | 'patrolling' | 'fleeing' | 'hostile' | 'dead' | 'interacting';

/** NPC relationship levels */
export type RelationshipLevel = 'hostile' | 'unfriendly' | 'neutral' | 'friendly' | 'trusted' | 'ally';

/** NPC dialogue line */
export interface DialogueLine {
  id: string;
  text: string;
  emotion?: 'happy' | 'angry' | 'sad' | 'surprised' | 'calm';
  choices?: DialogueChoice[];
}

/** NPC dialogue choice */
export interface DialogueChoice {
  id: string;
  text: string;
  requires?: { reputation: number; faction?: string; item?: string };
  consequence?: { reputation: number; faction?: string; item?: string; missionId?: string };
}

/** NPC trade item */
export interface TradeItem {
  id: string;
  name: string;
  price: number;
  stock: number;
  maxStock: number;
  category: 'weapon' | 'armor' | 'consumable' | 'tool' | 'collectible';
}

/** NPC as exposed via MCP */
export interface NPC {
  id: string;
  name: string;
  type: 'citizen' | 'merchant' | 'guard' | 'npc' | 'faction';
  state: NPCState;
  position: { x: number; y: number; z: number };
  health: number;
  maxHealth: number;
  relationship: RelationshipLevel;
  relationshipScore: number;
  faction?: string;
  dialogue?: DialogueLine;
  trade?: { items: TradeItem[]; shopName?: string };
  awareness: number;
  lastSeenPlayerAt?: { x: number; y: number; z: number };
}

/** NPC interaction result */
export interface InteractionResult {
  success: boolean;
  message: string;
  newRelationship?: number;
  reputationChange?: number;
  tradeResult?: { bought?: TradeItem[]; sold?: TradeItem[] };
  dialogueResponse?: DialogueLine;
}

export type NPCHandler = (params: JsonValue) => Promise<JsonValue>;
