// GAME-DEPLOY-BACKUP-R001 — Schedule backups

export interface ScheduledBackup {
  id: string;
  cron: string;
  enabled: boolean;
  lastRun?: number;
  nextRun?: number;
  createdAt: number;
}

/** Manages periodic backup scheduling */
export class BackupScheduler {
  private schedules = new Map<string, ScheduledBackup>();

  create(cron: string): ScheduledBackup {
    const entry: ScheduledBackup = {
      id: `backup-schedule-${Date.now()}`,
      cron,
      enabled: true,
      createdAt: Date.now(),
    };
    this.schedules.set(entry.id, entry);
    return entry;
  }

  delete(id: string): boolean { return this.schedules.delete(id); }
  list(): ScheduledBackup[] { return Array.from(this.schedules.values()); }
  get(id: string): ScheduledBackup | undefined { return this.schedules.get(id); }
}
