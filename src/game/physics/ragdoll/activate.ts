// GAME-PHYSICS-RAGDOLL-R001 — Activate ragdoll physics on a character

import type { PhysicsBody } from '../../types/physics.js';

/** Ragdoll state enumeration. */
export const RagdollState = {
  Inactive: 'inactive',
  Active: 'active',
  Stabilizing: 'stabilizing',
} as const;
export type RagdollState = (typeof RagdollState)[keyof typeof RagdollState];

/** Ragdoll activation context per body. */
export interface RagdollContext {
  bodyId: string;
  state: RagdollState;
  activatedAt: number;
  boneIds: string[];
}

/**
 * Activate ragdoll physics on a character body.
 *
 * @param body - The character body to activate ragdoll on
 * @param boneIds - List of bone body IDs participating in the ragdoll
 * @param timestamp - Current simulation timestamp
 * @returns The ragdoll context for this activation
 */
export function activateRagdoll(body: PhysicsBody, boneIds: string[], timestamp: number): RagdollContext {
  body.isKinematic = false;
  body.isStatic = false;

  return {
    bodyId: body.id,
    state: RagdollState.Active,
    activatedAt: timestamp,
    boneIds,
  };
}
