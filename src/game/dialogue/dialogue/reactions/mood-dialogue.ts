// GAME-DIALOGUE-REACTIONS-R008

import { MoodLevel } from './mood.js';
import { getMood, isInMoodRange } from './mood.js';
import { selectReaction, defaultReactionText } from './select.js';
import { getFilters } from '../choices/contextual.js';
import { getAvailableChoices } from '../choices/show.js';

/**
 * Select dialogue nodes based on an NPC's current mood.
 * @param npcId - The NPC whose mood affects the selection.
 * @param contextId - The dialogue context.
 * @returns The mood-appropriate dialogue text or node ID.
 */
export function selectMoodDialogue(npcId: string, contextId: string): {
  text: string;
  mood: MoodLevel;
  nodeId: string | null;
} {
  const mood = getMood(npcId);

  if (mood <= MoodLevel.Annoyed) {
    return {
      text: getHostileDialogue(npcId),
      mood,
      nodeId: null,
    };
  }
  if (mood >= MoodLevel.Friendly) {
    return {
      text: getFriendlyDialogue(npcId),
      mood,
      nodeId: null,
    };
  }
  return {
    text: defaultReactionText(mood),
    mood,
    nodeId: null,
  };
}

/**
 * Check if an NPC's mood allows them to engage in a specific dialogue.
 */
export function moodAllowsDialogue(npcId: string, minMood: MoodLevel): boolean {
  return getMood(npcId) >= minMood;
}

/**
 * Get mood-prefixed dialogue text.
 */
export function prefixedDialogue(npcId: string, baseText: string): string {
  const mood = getMood(npcId);
  const prefix = moodPrefix(mood);
  return `${prefix} ${baseText}`;
}

/**
 * Check if a dialogue choice should be shown based on mood.
 */
export function filterChoicesByMood(
  npcId: string,
  contextId: string,
  availableChoices: ReturnType<typeof getAvailableChoices>,
): ReturnType<typeof getAvailableChoices> {
  const mood = getMood(npcId);
  if (mood <= MoodLevel.Angry) {
    // Angry NPCs only accept action-type choices
    return availableChoices.filter((c) => c.def.type === 'action');
  }
  return availableChoices;
}

/**
 * Get a hostile dialogue response based on NPC.
 */
function getHostileDialogue(npcId: string): string {
  const responses = [
    'Get away from me!',
    'I have no time for you.',
    'Stay out of my way.',
    'Go away.',
  ];
  const idx = hashCode(npcId) % responses.length;
  return responses[Math.abs(idx)];
}

/**
 * Get a friendly dialogue response based on NPC.
 */
function getFriendlyDialogue(_npcId: string): string {
  const responses = [
    "It's good to see you.",
    'What can I do for you?',
    'I\'m feeling quite cheerful today.',
    "Let me help you.",
  ];
  return responses[0];
}

/**
 * Get a mood prefix for dialogue text.
 */
function moodPrefix(mood: MoodLevel): string {
  const prefixes: Record<MoodLevel, string> = {
    [MoodLevel.Hostile]: '*',
    [MoodLevel.Angry]: '-',
    [MoodLevel.Annoyed]: '~',
    [MoodLevel.Neutral]: '',
    [MoodLevel.Friendly]: '+',
    [MoodLevel.Happy]: '~',
    [MoodLevel.Elated]: '^',
  };
  return prefixes[mood] || '';
}

function hashCode(s: string): number {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash * 31 + s.charCodeAt(i)) | 0;
  }
  return hash;
}
