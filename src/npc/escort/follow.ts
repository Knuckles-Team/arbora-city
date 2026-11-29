// GAME-NPC-ESCORT-R002

/**
 * Moving an NPC to follow the player.
 * GAME-NPC-ESCORT-R002
 */

import type { NpcId, TilePos } from '../base-types.js';

export interface FollowState {
  followerNpcId: NpcId;
  leaderPosition: TilePos;
  desiredDistance: number;
  currentDistance: number;
  following: boolean;
  lastUpdated: number;
}

const followStates = new Map<NpcId, FollowState>();

/**
 * Move an NPC to follow the player.
 * GAME-NPC-ESCORT-R002
 */
export function followPlayer(
  followerNpcId: NpcId,
  leaderPosition: TilePos,
  distance: number = 3
): FollowState {
  const dx = Math.abs(leaderPosition.x);
  const dy = Math.abs(leaderPosition.y);
  const currentDistance = Math.sqrt(dx * dx + dy * dy);

  const state: FollowState = {
    followerNpcId,
    leaderPosition: { ...leaderPosition },
    desiredDistance: Math.max(1, distance),
    currentDistance,
    following: true,
    lastUpdated: Date.now(),
  };

  followStates.set(followerNpcId, state);
  return state;
}

export function getFollowState(followerNpcId: NpcId): FollowState | undefined {
  return followStates.get(followerNpcId);
}

export function isFollowing(followerNpcId: NpcId): boolean {
  const state = followStates.get(followerNpcId);
  return state?.following ?? false;
}

export function stopEscortFollow(followerNpcId: NpcId): void {
  const state = followStates.get(followerNpcId);
  if (state) {
    state.following = false;
    state.lastUpdated = Date.now();
  }
}

export function updateLeaderPosition(
  followerNpcId: NpcId,
  newLeaderPos: TilePos
): void {
  const state = followStates.get(followerNpcId);
  if (state) {
    state.leaderPosition = { ...newLeaderPos };
    state.currentDistance = Math.abs(newLeaderPos.x) + Math.abs(newLeaderPos.y);
    state.lastUpdated = Date.now();
  }
}

export function setDesiredDistance(
  followerNpcId: NpcId,
  distance: number
): void {
  const state = followStates.get(followerNpcId);
  if (state) {
    state.desiredDistance = Math.max(1, distance);
  }
}

export function clearFollowState(followerNpcId: NpcId): void {
  followStates.delete(followerNpcId);
}

export function clearAllFollowStates(): void {
  followStates.clear();
}
