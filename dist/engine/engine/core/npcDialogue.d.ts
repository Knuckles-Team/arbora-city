import type { CityRenderer, NpcEmotion, NpcGesture, NpcDialogueManager } from './types';
/** Emotion keyword parsed from LLM output. */
export { type NpcEmotion, type NpcGesture, type NpcResponse, type NpcInfo, type NpcDialogueManager } from './types';
/**
 * Parse the emotion keyword from an LLM response string.
 * Falls back to 'neutral' when the response doesn't contain a keyword.
 * Uses a regex so tests can assert deterministic parsing without an actual LLM.
 */
export declare function parseEmotion(text: string): NpcEmotion;
/**
 * Parse the gesture keyword from an LLM response string.
 * Falls back to a seeded random pick so tests see deterministic results.
 */
export declare function parseGesture(text: string): NpcGesture;
/**
 * Create a new NPC dialogue manager.
 * @param renderer - The 3D/2D renderer to show speech bubbles through
 * @returns A dialogue manager instance
 */
export declare function createNpcDialogueManager(renderer: CityRenderer): NpcDialogueManager;
//# sourceMappingURL=npcDialogue.d.ts.map