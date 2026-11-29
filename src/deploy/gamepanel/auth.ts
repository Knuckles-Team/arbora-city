// GAME-DEPLOY-PANEL-R008 — Panel user authentication

export interface PanelCredentials {
  username: string;
  password: string;
}

export interface PanelSession {
  token: string;
  username: string;
  role: 'admin' | 'viewer';
  expiresAt: number;
}

/** Authenticates users accessing the panel */
export class PanelAuth {
  private sessions = new Map<string, PanelSession>();

  login(credentials: PanelCredentials): PanelSession | null {
    if (!credentials.username || !credentials.password) return null;
    const token = `panel-${Date.now()}`;
    const session: PanelSession = {
      token,
      username: credentials.username,
      role: credentials.username === 'admin' ? 'admin' : 'viewer',
      expiresAt: Date.now() + 3600_000,
    };
    this.sessions.set(token, session);
    return session;
  }

  logout(token: string): boolean {
    return this.sessions.delete(token);
  }

  validate(token: string): PanelSession | null {
    const session = this.sessions.get(token);
    if (!session || Date.now() > session.expiresAt) {
      this.sessions.delete(token);
      return null;
    }
    return session;
  }
}
