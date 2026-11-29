// GAME-SERVER-PLAYERLIMIT-R001 — Player limit enforcement
// GAME-SERVER-PLAYERLIMIT-R002 — Queue management
// GAME-SERVER-PLAYERLIMIT-R003 — Full server notification

export interface QueueEntry {
  playerId: string;
  displayName: string;
  queuedAt: number;
}

/** Enforces player limits and manages the waiting queue */
export class PlayerLimitManager {
  private readonly currentPlayers = new Set<string>();
  private readonly queue: QueueEntry[] = [];
  private _maxPlayers: number;

  constructor(maxPlayers: number = 64) {
    this._maxPlayers = maxPlayers;
  }

  /** Try to add a player. Returns acceptance status and queue position if queued. */
  tryAddPlayer(playerId: string, displayName: string): { accepted: boolean; queuePosition?: number; message: string } {
    if (this.currentPlayers.size < this._maxPlayers) {
      this.currentPlayers.add(playerId);
      return { accepted: true, message: `Player ${displayName} joined` };
    }
    const entry: QueueEntry = { playerId, displayName, queuedAt: Date.now() };
    this.queue.push(entry);
    return { accepted: false, queuePosition: this.queue.length, message: `Server is full. Queue position: ${this.queue.length}` };
  }

  /** Remove a player and optionally promote from queue */
  removePlayer(playerId: string): { kickedFromQueue: boolean; nextInLine?: QueueEntry } {
    this.currentPlayers.delete(playerId);
    let nextInLine: QueueEntry | undefined;
    if (this.queue.length > 0) {
      nextInLine = this.queue.shift();
      if (nextInLine) this.currentPlayers.add(nextInLine.playerId);
    }
    return {
      kickedFromQueue: !!this.queue.find((e) => e.playerId === playerId),
      nextInLine: nextInLine || undefined,
    };
  }

  removeFromQueue(playerId: string): boolean {
    const idx = this.queue.findIndex((e) => e.playerId === playerId);
    if (idx >= 0) { this.queue.splice(idx, 1); return true; }
    return false;
  }

  getQueue(): QueueEntry[] { return [...this.queue]; }
  getPlayerCount(): number { return this.currentPlayers.size; }
  isFull(): boolean { return this.currentPlayers.size >= this._maxPlayers; }
  getRemainingSlots(): number { return Math.max(0, this._maxPlayers - this.currentPlayers.size); }
  setMaxPlayers(newMax: number): void { this._maxPlayers = newMax; }
  get maxPlayers(): number { return this._maxPlayers; }
  get queueLength(): number { return this.queue.length; }
}
