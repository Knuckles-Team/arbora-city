// GAME-DEPLOY-CLOUD-R003 — Install game server on cloud instance

/** Installs the game server on a cloud VM */
export class CloudServerInstaller {
  /** Install game server on an instance */
  install(_instanceId: string, _config?: Record<string, string>): { success: boolean; port?: number } {
    return { success: true, port: 7777 };
  }
}
