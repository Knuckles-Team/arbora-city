// GAME-DIALOGUE-TREES-INDEX

export type {
  DialogueNode,
  DialogueChoice,
  DialogueAction,
  DialogueCondition,
  DialogueTreeDefinition,
  DialogueRarity,
} from './define.js';

export {
  createDialogueTree,
  addDialogueNode,
  getDialogueNode,
} from './define.js';

export type {
  DialogueInstance,
  DialogueEntry,
  DialogueState,
} from './start.js';

export {
  createDialogueState,
  startDialogue,
  getActiveDialogueInstance,
  endDialogue,
} from './start.js';

export {
  getAvailableChoices,
  presentChoices,
  hasAvailableChoices,
  choiceCount,
} from './choices.js';

export type { BranchResult } from './branch.js';

export {
  followBranch,
  getDialoguePath,
} from './branch.js';

export type { EndResult } from './end.js';

export {
  endDialogueConversation,
  isDialogueEnded,
  getDialogueSummary,
} from './end.js';

export type { DialogueDisplayLine, DialogueDisplayState } from './display.js';

export {
  buildDisplayState,
  getActiveDialogueText,
  getSpeakerName,
  getDialogueHistory,
} from './display.js';

export {
  evaluateCondition,
  evaluateAllConditions,
  evaluateAnyCondition,
  filterValidConditions,
  createCondition,
  flagCondition,
  variableCondition,
} from './conditions.js';

export type { ActionResult } from './actions.js';

export {
  executeAction,
  executeActions,
  executeNodeActions,
} from './actions.js';
