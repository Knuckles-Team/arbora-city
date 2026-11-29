// GAME-DEPLOY-SELFHOST-R007 — Self-host log viewer

export interface SelfHostLogEntry {
  timestamp: number;
  level: string;
  message: string;
}

/** Shows self-hosted server logs in the UI */
export class SelfHostLogViewer {
  private logs: SelfHostLogEntry[] = [];

  /** Add a log line */
  add(entry: SelfHostLogEntry): void {
    this.logs.push(entry);
    if (this.logs.length > 5000) this.logs.splice(0, this.logs.length - 5000);
  }

  /** Get recent logs */
  getRecent(count = 100): SelfHostLogEntry[] {
    return [...this.logs].reverse().slice(0, count);
  }
}
