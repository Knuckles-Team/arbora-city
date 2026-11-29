// GAME-DIALOGUE-REACTIONS-INDEX

export type {
  MoodLevel,
  MoodState,
} from './mood.js';

export {
  MOOD_LABELS,
  getMoodState,
  setMood,
  getMood,
  getMoodLabel,
  getMoodLevel,
  isInMoodRange,
  getAllMoods,
} from './mood.js';

export type { ReactionSelection } from './select.js';

export {
  selectReaction,
  reactionsForMood,
  defaultReactionText,
} from './select.js';

export type { MoodChangeResult } from './modify.js';

export {
  modifyMood,
  applyChoiceMoodImpact,
  setDecayRate,
  getDecayRate,
  resetMood,
} from './modify.js';

export type { ReactionDisplay } from './display.js';

export {
  displayReaction,
  buildReactionDisplay,
  getReactionHistory,
  moodBasedDialogueText,
  isReactionReady,
  getMoodStats,
} from './display.js';

export type { ReactionAnimationData } from './animation.js';

export {
  playAnimation,
  getAnimationId,
  getAnimationDuration,
  getPendingAnimations,
  clearAnimations,
} from './animation.js';

export type { ReactionSoundData } from './sound.js';

export {
  playSound,
  getSoundId,
  setSoundMapping,
  getPendingSounds,
  clearSounds,
} from './sound.js';

export {
  applyDecay,
  decayAll,
  timeToNeutral,
  decayPerSecond,
} from './decay.js';

export {
  selectMoodDialogue,
  moodAllowsDialogue,
  prefixedDialogue,
  filterChoicesByMood,
} from './mood-dialogue.js';
