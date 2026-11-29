// GAME-DEPLOY-LOGGING-R002 — Log level management

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/** Sets the minimum log level to record */
export class LogLevelManager {
  private level: LogLevel = 'debug';

  set(level: LogLevel): void { this.level = level; }
  get(): LogLevel { return this.level; }
  isAbove(check: LogLevel): boolean {
    return this.levelOrder(this.level) >= this.levelOrder(check);
  }
  private levelOrder(l: LogLevel): number {
    return { debug: 0, info: 1, warn: 2, error: 3 }[l];
  }
}
