// GAME-SERVER-MANAGEMENT-R009 — Remote admin access via secure tunnel

export interface TunnelConfig {
  /** Server ID to tunnel to */
  serverId: string;
  /** Tunnel port on the local machine */
  localPort: number;
  /** Target port on the remote server */
  remotePort: number;
  /** Protocol: "tcp" or "ws" */
  protocol: 'tcp' | 'ws';
}

export interface RemoteSession {
  sessionId: string;
  tunnelConfig: TunnelConfig;
  /** Whether the tunnel is active */
  active: boolean;
  /** Connection established timestamp */
  connectedAt: number;
  /** Bytes transferred */
  bytesTransferred: number;
}

/** Manages remote admin access tunnels */
export class RemoteAccess {
  private readonly sessions = new Map<string, RemoteSession>();

  /** Open a new remote tunnel */
  openTunnel(config: TunnelConfig, _adminId: string): RemoteSession {
    const session: RemoteSession = {
      sessionId: `tunnel-${Math.random().toString(36).substring(2, 12)}`,
      tunnelConfig: config,
      active: true,
      connectedAt: Date.now(),
      bytesTransferred: 0,
    };
    this.sessions.set(session.sessionId, session);
    return session;
  }

  /** Close a remote tunnel */
  closeTunnel(sessionId: string): { success: boolean; error?: string } {
    const session = this.sessions.get(sessionId);
    if (!session) return { success: false, error: 'Session not found' };
    session.active = false;
    return { success: true };
  }

  /** Check if a tunnel is active */
  isTunnelActive(sessionId: string): boolean {
    const session = this.sessions.get(sessionId);
    return !!session && session.active;
  }

  /** Get all active sessions */
  getActiveSessions(): RemoteSession[] {
    return Array.from(this.sessions.values()).filter((s) => s.active);
  }

  /** Get all sessions */
  getAllSessions(): RemoteSession[] {
    return Array.from(this.sessions.values());
  }

  /** Count of active tunnels */
  get activeCount(): number {
    return Array.from(this.sessions.values()).filter((s) => s.active).length;
  }
}
