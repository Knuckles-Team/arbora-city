// GAME-SERVER-MANAGEMENT-R006 — Maintenance scheduling

export type TaskAction = 'restart' | 'backup' | 'update' | 'maintenance' | 'custom';

export interface ScheduledTask {
  id: string;
  name: string;
  /** Cron expression (e.g. "0 3 * * *" for daily at 3am) */
  cron: string;
  action: TaskAction;
  /** Task parameters */
  params: Record<string, string>;
  /** Whether the task is active */
  enabled: boolean;
  /** Last execution timestamp */
  lastRun?: number;
  /** Next scheduled run */
  nextRun?: number;
  /** When the task was created */
  createdAt: number;
}

/** Simple cron expression matcher (supports minute, hour, day-of-month, month, day-of-week) */
class CronMatcher {
  matches(cron: string, date: Date): boolean {
    const [minute, hour, dom, month, dow] = cron.split(' ').map((part) => parseInt(part, 10));
    if (isNaN(minute) || isNaN(hour)) return false;
    // Day-of-month/month check (0 = every)
    if (dom > 0 && date.getDate() !== dom) return false;
    if (month > 0 && date.getMonth() + 1 !== month) return false;
    if (dow > 0 && date.getDay() !== dow) return false;
    return date.getMinutes() === minute && date.getHours() === hour;
  }
}

/** Scheduler for maintenance tasks */
export class MaintenanceScheduler {
  private readonly tasks = new Map<string, ScheduledTask>();
  private readonly cronMatcher = new CronMatcher();
  private timerId: ReturnType<typeof setInterval> | null = null;

  /** Create a scheduled task */
  createTask(name: string, cron: string, action: TaskAction, params: Record<string, string> = {}): ScheduledTask {
    const task: ScheduledTask = {
      id: `task-${Date.now()}`,
      name,
      cron,
      action,
      params,
      enabled: true,
      createdAt: Date.now(),
    };
    this.tasks.set(task.id, task);
    return task;
  }

  /** Delete a scheduled task */
  deleteTask(id: string): { success: boolean; error?: string } {
    if (!this.tasks.has(id)) return { success: false, error: 'Task not found' };
    this.tasks.delete(id);
    return { success: true };
  }

  /** Edit a scheduled task */
  editTask(id: string, updates: Partial<Pick<ScheduledTask, 'cron' | 'action' | 'params' | 'name'>>): { success: boolean; error?: string } {
    const task = this.tasks.get(id);
    if (!task) return { success: false, error: 'Task not found' };
    Object.assign(task, updates);
    return { success: true };
  }

  /** List all tasks */
  listTasks(): ScheduledTask[] {
    return Array.from(this.tasks.values());
  }

  /** Get a task by ID */
  getTask(id: string): ScheduledTask | undefined {
    return this.tasks.get(id);
  }

  /** Pause a task */
  pauseTask(id: string): { success: boolean; error?: string } {
    const task = this.tasks.get(id);
    if (!task) return { success: false, error: 'Task not found' };
    task.enabled = false;
    return { success: true };
  }

  /** Resume a paused task */
  resumeTask(id: string): { success: boolean; error?: string } {
    const task = this.tasks.get(id);
    if (!task) return { success: false, error: 'Task not found' };
    task.enabled = true;
    return { success: true };
  }

  /** Start the scheduler engine */
  start(): void {
    if (this.timerId) return;
    this.timerId = setInterval(() => this.tick(), 10_000); // Check every 10 seconds
  }

  /** Stop the scheduler engine */
  stop(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  /** Tick — check all tasks against current time */
  private tick(): void {
    for (const task of this.tasks.values()) {
      if (!task.enabled) continue;
      if (task.nextRun && Date.now() < task.nextRun) continue;
      if (this.cronMatcher.matches(task.cron, new Date())) {
        this.executeTask(task);
      }
      // Calculate next run
      task.nextRun = this.nextRunTime(task.cron);
    }
  }

  /** Execute a task and log */
  private executeTask(task: ScheduledTask): void {
    task.lastRun = Date.now();
    // In production, dispatch to the appropriate handler
    // For now, log it
    const paramsStr = Object.entries(task.params).map(([k, v]) => `${k}=${v}`).join(', ');
    console.log(`[SCHEDULER] Executed ${task.name}: ${task.action} ${paramsStr}`);
  }

  /** Calculate next matching time from cron expression */
  private nextRunTime(cron: string): number {
    // Simplified: next hour at the specified minute
    const [minuteStr] = cron.split(' ');
    const minute = parseInt(minuteStr, 10);
    const now = new Date();
    const next = new Date(now);
    next.setMinutes(minute, 0, 0);
    if (next <= now) {
      next.setHours(next.getHours() + 1);
    }
    return next.getTime();
  }
}
