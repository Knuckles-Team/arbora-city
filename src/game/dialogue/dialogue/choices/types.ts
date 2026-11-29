// GAME-DIALOGUE-CHOICES-R005
// GAME-DIALOGUE-CHOICES-R006

/** Dialogue choice types supported by the system. */
export const DialogueChoiceType = {
  Dialogue: 'dialogue',
  Action: 'action',
  Reject: 'reject',
} as const;
export type DialogueChoiceType = (typeof DialogueChoiceType)[keyof typeof DialogueChoiceType];

/** Rarity levels that control choice availability frequency. */
export const ChoiceRarity = {
  Common: 'common',
  Uncommon: 'uncommon',
  Rare: 'rare',
  Legendary: 'legendary',
} as const;
export type ChoiceRarity = (typeof ChoiceRarity)[keyof typeof ChoiceRarity];

/** A single dialogue choice definition. */
export interface DialogueChoiceDef {
  id: string;
  text: string;
  type: DialogueChoiceType;
  nextNodeId: string | null;
  conditionIds: string[];
  consequenceIds: string[];
  rarity: ChoiceRarity;
  /** If true, the choice cannot be reselected after being used. */
  persistent: boolean;
}

/** A choice instance during dialogue playback. */
export interface DialogueChoiceInstance {
  def: DialogueChoiceDef;
  available: boolean;
  used: boolean;
  contextualFilters: string[];
}

/** Default rarity display thresholds. */
export const RARITY_WEIGHTS: Record<ChoiceRarity, number> = {
  [ChoiceRarity.Common]: 1.0,
  [ChoiceRarity.Uncommon]: 0.75,
  [ChoiceRarity.Rare]: 0.5,
  [ChoiceRarity.Legendary]: 0.25,
};

/** Maximum number of choices displayed at once. */
export const MAX_VISIBLE_CHOICES = 5;
