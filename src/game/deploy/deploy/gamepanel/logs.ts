// GAME-DEPLOY-PANEL-R007 — Live server logs

export interface LiveLogEntry {
  timestamp: number;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  playerId?: string;
}

/** View server logs on the panel */
export class PanelLogViewer {
  private logs: LiveLogEntry[] = [];

  addLog(entry: LiveLogEntry): void {
    this.logs.push(entry);
    if (this.logs.length > 5000) {
      this.logs.splice(0, this.logs.length - 5000);
    }
  }

  /** Get recent logs */
  getRecent(limit = 100): LiveLogEntry[] {
    return [...this.logs].reverse().slice(0, limit);
  }

  /** Filter by level */
  filterByLevel(level: LiveLogEntry['level']): LiveLogEntry[] {
    return this.logs.filter((l) => l.level === level);
  }

  /** Search logs */
  search(query: string): LiveLogEntry[] {
    const q = query.toLowerCase();
    return this.logs.filter((l) => l.message.toLowerCase().includes(q));
  }
}
