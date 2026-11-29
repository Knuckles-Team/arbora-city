// GAME-SERVER-SCHEDULING-R008 — Task execution history

export interface HistoryRecord {
  taskId: string;
  taskName: string;
  startedAt: number;
  completedAt: number;
  success: boolean;
  errorMessage?: string;
}

/** Stores and manages execution history for scheduled tasks */
export class TaskHistory {
  private readonly records: HistoryRecord[] = [];
  private readonly maxRecords: number;

  constructor(maxRecords = 1000) {
    this.maxRecords = maxRecords;
  }

  /** Record an execution */
  record(taskId: string, taskName: string, success: boolean, errorMessage?: string): void {
    const record: HistoryRecord = {
      taskId,
      taskName,
      startedAt: Date.now(),
      completedAt: Date.now(),
      success,
      errorMessage,
    };
    this.records.push(record);
    if (this.records.length > this.maxRecords) {
      this.records.splice(0, this.records.length - this.maxRecords);
    }
  }

  /** Get history for a specific task */
  getHistory(taskId: string): HistoryRecord[] {
    return this.records.filter((r) => r.taskId === taskId);
  }

  /** Get recent history across all tasks */
  recent(limit = 50): HistoryRecord[] {
    return [...this.records].reverse().slice(0, limit);
  }

  /** Get all history */
  getAll(): HistoryRecord[] {
    return [...this.records];
  }

  /** Get successful executions */
  getSuccessful(): HistoryRecord[] {
    return this.records.filter((r) => r.success);
  }

  /** Get failed executions */
  getFailed(): HistoryRecord[] {
    return this.records.filter((r) => !r.success);
  }

  /** Count of records */
  get count(): number {
    return this.records.length;
  }
}
