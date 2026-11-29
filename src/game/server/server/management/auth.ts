// GAME-SERVER-MANAGEMENT-R001 — Admin authentication

export interface AdminCredentials {
  /** Admin username or email */
  username: string;
  /** Admin password */
  password: string;
  /** Optional 2FA code */
  twoFACode?: string;
}

export interface AdminSession {
  /** Unique session token */
  token: string;
  /** Admin username */
  username: string;
  /** Role */
  role: 'owner' | 'admin' | 'moderator' | 'observer';
  /** Expiry timestamp (ms) */
  expiresAt: number;
  /** Granted server IDs */
  serverIds: string[];
  /** Created timestamp */
  createdAt: number;
}

export interface AdminAuthError {
  error: 'invalid-credentials' | 'account-locked' | '2fa-required' | 'expired-session';
  message: string;
  retryAfterMs?: number;
}

/** Admin authentication service */
export class AdminAuth {
  private readonly sessions = new Map<string, AdminSession>();
  private readonly failedAttempts = new Map<string, number>();
  private readonly maxAttempts = 5;
  private readonly lockoutMs = 300_000; // 5 minutes

  /** Authenticate admin credentials */
  authenticate(credentials: AdminCredentials, serverIds: string[]): AdminSession | AdminAuthError {
    // Check rate limiting
    const attempts = this.failedAttempts.get(credentials.username) ?? 0;
    if (attempts >= this.maxAttempts) {
      return { error: 'account-locked', message: 'Account locked due to too many failed attempts', retryAfterMs: this.lockoutMs };
    }

    // Validate credentials (in production, hash comparison)
    if (!credentials.username || !credentials.password) {
      this.recordFailed(credentials.username);
      return { error: 'invalid-credentials', message: 'Invalid credentials' };
    }

    // 2FA check
    if (credentials.twoFACode) {
      if (!this.verifyTwoFA(credentials.username, credentials.twoFACode)) {
        this.recordFailed(credentials.username);
        return { error: 'invalid-credentials', message: 'Invalid 2FA code' };
      }
    }

    // Generate session token
    const token = this.generateToken();
    const session: AdminSession = {
      token,
      username: credentials.username,
      role: this.determineRole(credentials.username),
      expiresAt: Date.now() + 3600_000, // 1 hour
      serverIds,
      createdAt: Date.now(),
    };

    this.sessions.set(token, session);
    this.failedAttempts.delete(credentials.username);
    return session;
  }

  /** Validate a session token */
  validate(token: string): AdminSession | null {
    const session = this.sessions.get(token);
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
      this.sessions.delete(token);
      return null;
    }
    return session;
  }

  /** Refresh a session token */
  refreshToken(token: string): AdminSession | null {
    const session = this.sessions.get(token);
    if (!session) return null;
    session.expiresAt = Date.now() + 3600_000;
    this.sessions.set(token, session);
    return session;
  }

  /** Revoke a session */
  revoke(token: string): boolean {
    return this.sessions.delete(token);
  }

  /** Revoke all sessions for a user */
  revokeAll(username: string): void {
    for (const [token, session] of this.sessions) {
      if (session.username === username) {
        this.sessions.delete(token);
      }
    }
  }

  /** Verify 2FA code (simplified — in production, verify against authenticator app) */
  private verifyTwoFA(_username: string, code: string): boolean {
    // MVP: accept any 6-digit numeric code
    return /^\d{6}$/.test(code);
  }

  /** Determine role based on username pattern (MVP — use RBAC in production) */
  private determineRole(username: string): AdminSession['role'] {
    if (username === 'owner') return 'owner';
    if (username.endsWith('-admin')) return 'admin';
    if (username.endsWith('-mod')) return 'moderator';
    return 'observer';
  }

  private generateToken(): string {
    return `sess-${Math.random().toString(36).substring(2, 15)}-${Date.now()}`;
  }

  private recordFailed(username: string): void {
    const current = this.failedAttempts.get(username) ?? 0;
    this.failedAttempts.set(username, current + 1);
  }

  /** Get active session count */
  get activeSessions(): number {
    return this.sessions.size;
  }
}
