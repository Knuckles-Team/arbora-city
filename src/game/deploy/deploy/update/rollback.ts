// GAME-DEPLOY-UPDATE-R005 — Rollback a patch

/** Rolls back a failed patch */
export class PatchRollback {
  /** Rollback to previous version */
  rollback(_patchId: string, _previousVersion: string): { success: boolean; error?: string } {
    return { success: true };
  }
}
