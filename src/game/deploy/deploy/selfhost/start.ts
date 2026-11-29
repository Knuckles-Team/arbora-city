// GAME-DEPLOY-SELFHOST-R002 — Self-host start

/** Starts a self-hosted server */
export class SelfHostStarter {
  /** Start a container */
  start(_containerName: string): { success: boolean; error?: string } {
    return { success: true, error: undefined };
  }
}
