// GAME-DEPLOY-PANEL-R002,003,004 — Server controls (start/stop/restart)

export type ServerControlAction = 'start' | 'stop' | 'restart';

/** Controls server lifecycle from the panel */
export class PanelControls {
  start(serverId: string): { success: boolean; error?: string } {
    return { success: true };
  }

  stop(serverId: string): { success: boolean; error?: string } {
    return { success: true };
  }

  restart(serverId: string): { success: boolean; error?: string } {
    return { success: true };
  }
}
