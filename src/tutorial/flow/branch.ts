// GAME-TUTORIAL-FLOW-R003 — Branch the tutorial based on player action

import { TutorialStep } from '../core/start.ts';

export interface Branch {
  condition: string;
  stepId: string;
  description: string;
}

const branches: Branch[] = [];
let activeBranch: Branch | null = null;

/**
 * Register a branch in the tutorial flow.
 */
export function registerBranch(condition: string, stepId: string, description: string): void {
  branches.push({ condition, stepId, description });
}

/**
 * Branch tutorial.
 * GAME-TUTORIAL-FLOW-R003
 */
export function branchTo(condition: string): Branch | null {
  const branch = branches.find(b => b.condition === condition);
  if (branch) {
    activeBranch = branch;
    return branch;
  }
  return null;
}

/**
 * Get the active branch.
 */
export function getActiveBranch(): Branch | null {
  return activeBranch;
}

/**
 * Clear active branch.
 */
export function clearBranch(): void {
  activeBranch = null;
}

/**
 * Get all branches.
 */
export function getAllBranches(): Branch[] {
  return [...branches];
}

/**
 * Clear all branches (for testing).
 */
export function clearAllBranches(): void {
  branches.length = 0;
  activeBranch = null;
}
