
export type ServerControlAction = 'start' | 'stop' | 'restart';

/** Controls server lifecycle from the panel */
export class PanelControls {
  start(_serverId: string): { success: boolean; error?: string } {
    return { success: true };
  }

  stop(_serverId: string): { success: boolean; error?: string } {
    return { success: true };
  }

  restart(_serverId: string): { success: boolean; error?: string } {
    return { success: true };
  }
}
