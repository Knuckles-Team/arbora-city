// GAME-AUDIO-ROUTING-R003 — Set the priority level for an audio group

import { getAudioGroup } from './define.js';

/**
 * Set the priority for an audio group.
 * Higher priority groups will not be ducked by lower priority ones.
 * @param groupName — the group name
 * @param priority — the new priority value
 * @returns success or error
 */
export function setGroupPriority(
  groupName: string,
  priority: number,
): { ok: true } | { ok: false; error: string } {
  const group = getAudioGroup(groupName);
  if (!group) {
    return { ok: false, error: `Unknown audio group: ${groupName}` };
  }

  group.priority = priority;
  return { ok: true };
}

/**
 * Get the priority for an audio group.
 * @param groupName — the group name
 * @returns the priority value or undefined
 */
export function getGroupPriority(groupName: string): number | undefined {
  const group = getAudioGroup(groupName);
  return group?.priority;
}

/**
 * Compare two group priorities.
 * @param groupA — first group name
 * @param groupB — second group name
 * @returns the name of the higher priority group, or 'equal'
 */
export function comparePriority(groupA: string, groupB: string): string {
  const a = getAudioGroup(groupA);
  const b = getAudioGroup(groupB);
  if (!a || !b) return 'unknown';
  if (a.priority > b.priority) return groupA;
  if (b.priority > a.priority) return groupB;
  return 'equal';
}

/**
 * Check if group A has higher priority than group B.
 * @param groupA — first group name
 * @param groupB — second group name
 * @returns true if groupA has higher priority
 */
export function isHigherPriority(groupA: string, groupB: string): boolean {
  const a = getAudioGroup(groupA);
  const b = getAudioGroup(groupB);
  return a !== undefined && b !== undefined && a.priority > b.priority;
}

/**
 * Check if a group has critical priority (highest).
 * @param groupName — the group name
 * @returns true if priority >= 200
 */
export function isCriticalPriority(groupName: string): boolean {
  const group = getAudioGroup(groupName);
  return group !== undefined && group.priority >= 200;
}
