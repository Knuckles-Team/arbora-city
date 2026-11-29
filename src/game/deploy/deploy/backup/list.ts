// GAME-DEPLOY-BACKUP-R005 — List backups

export interface BackupEntry {
  id: string;
  createdAt: number;
  sizeBytes: number;
  checksum: string;
}

/** Lists available backups */
export class BackupList {
  private entries: BackupEntry[] = [];

  add(entry: BackupEntry): void { this.entries.push(entry); }
  list(): BackupEntry[] { return [...this.entries]; }
  get(id: string): BackupEntry | undefined { return this.entries.find((e) => e.id === id); }
  remove(id: string): void { this.entries = this.entries.filter((e) => e.id !== id); }
  get count(): number { return this.entries.length; }
}
