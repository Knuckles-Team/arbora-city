// GAME-SERVER-MOTD-R001 — MOTD display
// GAME-SERVER-MOTD-R002 — MOTD persistence
// GAME-SERVER-MOTD-R003 — Daily MOTD rotation

export interface MotdEntry {
  /** Unique entry ID */
  id: string;
  /** The message content */
  message: string;
  /** Display priority (0 = lowest) */
  priority: number;
  /** When the message was created */
  createdAt: number;
  /** Whether the message is active */
  active: boolean;
}

/** Manages Message of the Day for the server */
export class MotdManager {
  private readonly entries = new Map<string, MotdEntry>();
  private currentId = 1;

  /** Set the current MOTD */
  setMessage(message: string, priority: number = 0): { id: string } {
    const entry: MotdEntry = {
      id: `motd-${this.currentId++}`,
      message,
      priority,
      createdAt: Date.now(),
      active: true,
    };
    this.entries.set(entry.id, entry);
    return { id: entry.id };
  }

  /** Get the highest-priority active MOTD */
  getDisplay(): MotdEntry | undefined {
    const active = Array.from(this.entries.values())
      .filter((e) => e.active)
      .sort((a, b) => b.priority - a.priority);
    return active[0];
  }

  /** Get all MOTD entries */
  getAll(): MotdEntry[] {
    return Array.from(this.entries.values());
  }

  /** Remove a MOTD entry */
  remove(id: string): boolean {
    return this.entries.delete(id);
  }

  /** Get a MOTD by ID */
  getById(id: string): MotdEntry | undefined {
    return this.entries.get(id);
  }

  /** Activate or deactivate an entry */
  toggle(id: string, active: boolean): boolean {
    const entry = this.entries.get(id);
    if (!entry) return false;
    entry.active = active;
    return true;
  }

  /** Count active MOTD entries */
  get activeCount(): number {
    return Array.from(this.entries.values()).filter((e) => e.active).length;
  }
}

/** Rotates MOTD entries on a daily cycle */
export class MotdRotator {
  private readonly queue: MotdEntry[] = [];
  private currentIndex = 0;

  /** Add entries to the rotation queue */
  addEntries(entries: MotdEntry[]): void {
    this.queue.push(...entries.filter((e) => e.active));
  }

  /** Get the current daily MOTD (round-robin) */
  next(): MotdEntry | undefined {
    if (this.queue.length === 0) return undefined;
    const entry = this.queue[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.queue.length;
    return entry;
  }

  /** Reset rotation (new day) */
  reset(): void {
    this.currentIndex = 0;
  }

  /** Count of queued entries */
  get count(): number {
    return this.queue.length;
  }
}
