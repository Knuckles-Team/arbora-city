// GAME-DIALOGUE-REACTIONS-R002

import { MoodLevel } from './mood.js';
import { getMood } from './mood.js';
import { getFilters, filterByContext } from '../choices/contextual.js';
import { getChoiceDef } from '../choices/define.js';
import type { DialogueChoiceDef, DialogueChoiceInstance } from '../choices/types.js';

export interface ReactionSelection {
  reactionId: string;
  moodRequired: MoodLevel;
  text: string;
}

/**
 * Select the best reaction for an NPC based on their mood and context.
 * @param npcId - The NPC whose reaction to select.
 * @param contextId - The dialogue context ID.
 * @returns The selected reaction, or null if none match.
 */
export function selectReaction(npcId: string, contextId: string): ReactionSelection | null {
  const mood = getMood(npcId);
  const filters = getFilters(contextId);
  const candidates: ReactionSelection[] = [];

  for (const def of getAllReactionDefinitions()) {
    if (def.moodRequired !== mood) continue;
    if (filters.length > 0 && !filters.includes(def.id)) continue;
    candidates.push({
      reactionId: def.id,
      moodRequired: mood,
      text: def.text,
    });
  }

  if (candidates.length === 0) {
    return null;
  }

  // Pick the first matching reaction (extend with weighted random selection)
  return candidates[0];
}

/**
 * Get all reactions that match a given mood level.
 */
export function reactionsForMood(npcId: string, mood: MoodLevel): ReactionSelection[] {
  const result: ReactionSelection[] = [];
  for (const def of getAllReactionDefinitions()) {
    if (def.moodRequired === mood) {
      result.push({
        reactionId: def.id,
        moodRequired: mood,
        text: def.text,
      });
    }
  }
  return result;
}

/**
 * Get the default reaction text for a mood.
 */
export function defaultReactionText(mood: MoodLevel): string {
  const defaults: Record<MoodLevel, string> = {
    [MoodLevel.Hostile]: '[Hostile reaction]',
    [MoodLevel.Angry]: '[Angry reaction]',
    [MoodLevel.Annoyed]: '[Annoyed reaction]',
    [MoodLevel.Neutral]: '[Neutral reaction]',
    [MoodLevel.Friendly]: '[Friendly reaction]',
    [MoodLevel.Happy]: '[Happy reaction]',
    [MoodLevel.Elated]: '[Elated reaction]',
  };
  return defaults[mood] || '[Unknown reaction]';
}

function getAllReactionDefinitions(): DialogueChoiceDef[] {
  // Reaction definitions are stored as action-type choices with mood metadata
  // At MVP, return empty list and let the game populate reactions.
  return [];
}
