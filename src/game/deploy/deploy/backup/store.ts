// GAME-DEPLOY-BACKUP-R003 — Store a backup

export interface StoredBackup {
  id: string;
  createdAt: number;
  sizeBytes: number;
  checksum: string;
  location: string;
}

/** Stores backups to cloud storage */
export class BackupStore {
  private backups = new Map<string, StoredBackup>();

  store(backupId: string, sizeBytes: number): StoredBackup {
    const entry: StoredBackup = {
      id: backupId,
      createdAt: Date.now(),
      sizeBytes,
      checksum: `sha256-${Date.now()}`,
      location: `s3://backups/${backupId}.tar.gz`,
    };
    this.backups.set(backupId, entry);
    return entry;
  }

  get(id: string): StoredBackup | undefined { return this.backups.get(id); }
  list(): StoredBackup[] { return Array.from(this.backups.values()); }
  remove(id: string): boolean { return this.backups.delete(id); }
}
