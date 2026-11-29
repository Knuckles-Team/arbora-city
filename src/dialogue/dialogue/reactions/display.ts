// GAME-DIALOGUE-REACTIONS-R004

import { MoodLevel, MOOD_LABELS } from './mood.js';
import { getMood, getMoodState } from './mood.js';
import { selectReaction, defaultReactionText, reactionsForMood } from './select.js';

export interface ReactionDisplay {
  npcId: string;
  mood: MoodLevel;
  moodLabel: string;
  text: string;
  timestamp: number;
}

/**
 * Display a reaction for an NPC.
 * @param npcId - The NPC showing the reaction.
 * @param contextId - The dialogue context.
 * @returns The displayable reaction.
 */
export function displayReaction(npcId: string, contextId: string): ReactionDisplay {
  const mood = getMood(npcId);
  const reaction = selectReaction(npcId, contextId);

  let text: string;
  if (reaction) {
    text = reaction.text;
  } else {
    text = defaultReactionText(mood);
  }

  return {
    npcId,
    mood,
    moodLabel: MOOD_LABELS[mood] || 'Unknown',
    text,
    timestamp: Date.now(),
  };
}

/**
 * Build a reaction display from raw state.
 */
export function buildReactionDisplay(
  npcId: string,
  mood: MoodLevel,
  customText?: string,
): ReactionDisplay {
  return {
    npcId,
    mood,
    moodLabel: MOOD_LABELS[mood] || 'Unknown',
    text: customText || defaultReactionText(mood),
    timestamp: Date.now(),
  };
}

/**
 * Get reaction history for an NPC.
 */
export function getReactionHistory(npcId: string): ReactionDisplay[] {
  const history = (globalThis as Record<string, unknown>)['__reactionHistory__'] as
    | ReactionDisplay[]
    | undefined;
  if (!history) return [];
  return history.filter((r) => r.npcId === npcId);
}

/**
 * Get mood-based dialogue text for an NPC.
 */
export function moodBasedDialogueText(npcId: string): string {
  const mood = getMood(npcId);
  if (mood <= MoodLevel.Annoyed) {
    return 'I am not in a good mood right now.';
  }
  if (mood >= MoodLevel.Friendly) {
    return "I'm feeling quite positive today.";
  }
  return 'What do you want?';
}

/**
 * Check if an NPC is ready to show a reaction.
 */
export function isReactionReady(npcId: string): boolean {
  const state = getMoodState(npcId);
  return state.lastModified > 0;
}

/**
 * Get mood statistics for an NPC.
 */
export function getMoodStats(npcId: string): { level: MoodLevel; label: string; decayRate: number } {
  const state = getMoodState(npcId);
  return {
    level: state.level,
    label: MOOD_LABELS[state.level] || 'Unknown',
    decayRate: state.decayRate,
  };
}
