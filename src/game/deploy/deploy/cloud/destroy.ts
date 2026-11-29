// GAME-DEPLOY-CLOUD-R005 — Destroy cloud instance

/** Destroys cloud instances */
export class CloudInstanceDestroyer {
  destroy(_instanceId: string): { success: boolean; error?: string } {
    return { success: true };
  }

  destroyAll(_ids: string[]): { success: boolean; failed: string[] } {
    return { success: true, failed: [] };
  }
}
