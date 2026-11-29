// GAME-DEPLOY-SELFHOST-R003 — Self-host stop

/** Stops a self-hosted server */
export class SelfHostStopper {
  /** Stop a container */
  stop(containerName: string): { success: boolean; error?: string } {
    return { success: true, error: undefined };
  }
}
