// GAME-DIALOGUE-CHOICES-INDEX

export type {
  DialogueChoiceDef,
  DialogueChoiceInstance,
  DialogueChoiceType,
  ChoiceRarity,
} from './types.js';

export {
  defineChoice,
  getChoiceDef,
  removeChoice,
  getAllChoices,
  createChoiceInstance,
  getChoiceInstance,
  hasChoice,
  choiceCount,
} from './define.js';

export {
  getAvailableChoices,
  isChoiceAvailable,
  availableChoiceCount,
} from './show.js';

export {
  evaluate,
  evaluateSingleCondition,
  anyConditionMet,
  atLeastConditionsMet,
} from './evaluate.js';

export type { ChoiceExecutionResult } from './execute.js';

export {
  execute,
  executeChain,
} from './execute.js';

export {
  shouldDisplay,
  applyRarity,
  getRarityWeight,
  rarer,
  rarityLabel,
} from './rarity.js';

export {
  disable,
  isDisabled,
  enable,
  disabledCount,
  clearDisabled,
  isPermanentlyUsed,
} from './disable.js';

export {
  setFilters,
  getFilters,
  filterByContext,
  getContextualChoices,
  addFilter,
  removeFilter,
} from './contextual.js';

export {
  MAX_VISIBLE_CHOICES,
  RARITY_WEIGHTS,
} from './types.js';
