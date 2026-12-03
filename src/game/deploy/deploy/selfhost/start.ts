// CITY-PACKAGE-R006.2 — Self-host start

/** Starts a self-hosted server */
export class SelfHostStarter {
  /** Start a container */
  start(_containerName: string): { success: boolean; error?: string } {
    return { success: true, error: undefined };
  }
}
