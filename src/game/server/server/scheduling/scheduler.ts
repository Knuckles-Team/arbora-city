// GAME-SERVER-SCHEDULING-R001 — Create a scheduled task
// GAME-SERVER-SCHEDULING-R002 — Delete a scheduled task
// GAME-SERVER-SCHEDULING-R003 — Edit a scheduled task
// GAME-SERVER-SCHEDULING-R004 — List scheduled tasks
// GAME-SERVER-SCHEDULING-R005 — Execute a scheduled task
// GAME-SERVER-SCHEDULING-R006 — Pause a scheduled task
// GAME-SERVER-SCHEDULING-R007 — Resume a scheduled task
// GAME-SERVER-SCHEDULING-R008 — Task history

export type ScheduledActionType = 'restart' | 'backup' | 'maintenance' | 'update' | 'custom';

export interface ScheduledAction {
  type: ScheduledActionType;
  params: Record<string, string>;
}

export interface ScheduledTask {
  /** Unique task ID */
  id: string;
  /** Task name */
  name: string;
  /** Cron expression */
  cron: string;
  /** Action to perform */
  action: ScheduledAction;
  /** Whether the task is active */
  enabled: boolean;
  /** Last execution timestamp */
  lastRun?: number;
  /** Next scheduled run */
  nextRun?: number;
  /** Creation timestamp */
  createdAt: number;
}

/** Cron-like scheduler for recurring server events */
export class Scheduler {
  private readonly tasks = new Map<string, ScheduledTask>();
  private history = new Map<string, ExecutionRecord[]>();
  private timerId: ReturnType<typeof setInterval> | null = null;

  /** Create a scheduled task */
  create(name: string, cron: string, action: ScheduledAction): ScheduledTask {
    const task: ScheduledTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      name,
      cron,
      action,
      enabled: true,
      createdAt: Date.now(),
    };
    this.tasks.set(task.id, task);
    this.history.set(task.id, []);
    task.nextRun = this.nextCronRun(cron);
    return task;
  }

  /** Delete a scheduled task */
  delete(id: string): { success: boolean; error?: string } {
    if (!this.tasks.has(id)) return { success: false, error: 'Task not found' };
    this.tasks.delete(id);
    this.history.delete(id);
    return { success: true };
  }

  /** Edit a scheduled task */
  edit(id: string, updates: Partial<ScheduledTask>): { success: boolean; error?: string } {
    const task = this.tasks.get(id);
    if (!task) return { success: false, error: 'Task not found' };
    Object.assign(task, updates);
    return { success: true };
  }

  /** List all tasks */
  list(): ScheduledTask[] {
    return Array.from(this.tasks.values());
  }

  /** Get a task by ID */
  get(id: string): ScheduledTask | undefined {
    return this.tasks.get(id);
  }

  /** Execute a task */
  execute(id: string): { success: boolean; error?: string } {
    const task = this.tasks.get(id);
    if (!task) return { success: false, error: 'Task not found' };
    if (!task.enabled) return { success: false, error: 'Task is paused' };

    const record: ExecutionRecord = {
      taskId: task.id,
      taskName: task.name,
      startedAt: Date.now(),
      completedAt: Date.now(),
      success: true,
      message: `Task ${task.action.type} executed`,
    };
    task.lastRun = Date.now();
    const hist = this.history.get(task.id) ?? [];
    hist.push(record);
    this.history.set(task.id, hist);

    // Calculate next run
    task.nextRun = this.nextCronRun(task.cron);
    return { success: true };
  }

  /** Pause a task */
  pause(id: string): { success: boolean; error?: string } {
    const task = this.tasks.get(id);
    if (!task) return { success: false, error: 'Task not found' };
    task.enabled = false;
    return { success: true };
  }

  /** Resume a task */
  resume(id: string): { success: boolean; error?: string } {
    const task = this.tasks.get(id);
    if (!task) return { success: false, error: 'Task not found' };
    task.enabled = true;
    return { success: true };
  }

  /** Get execution history for a task */
  getHistory(id: string): ExecutionRecord[] {
    return this.history.get(id) ?? [];
  }

  /** Start the scheduler engine */
  start(): void {
    if (this.timerId) return;
    this.timerId = setInterval(() => this.tick(), 60_000); // Check every minute
  }

  /** Stop the scheduler */
  stop(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  /** Tick — check for tasks due to run */
  private tick(): void {
    for (const task of this.tasks.values()) {
      if (!task.enabled) continue;
      if (task.nextRun && Date.now() < task.nextRun) continue;
      if (task.nextRun && Date.now() >= task.nextRun) {
        this.execute(task.id);
      }
    }
  }

  /** Simple cron parser — extracts minute/hour for next run calculation */
  private nextCronRun(cron: string): number {
    const parts = cron.split(' ');
    if (parts.length < 2) return Date.now() + 60_000;
    const minute = parseInt(parts[0], 10);
    const hour = parseInt(parts[1], 10);
    if (isNaN(minute) || isNaN(hour)) return Date.now() + 60_000;
    const now = new Date();
    const next = new Date(now);
    next.setHours(hour, minute, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);
    return next.getTime();
  }
}

export interface ExecutionRecord {
  taskId: string;
  taskName: string;
  startedAt: number;
  completedAt: number;
  success: boolean;
  message: string;
}
