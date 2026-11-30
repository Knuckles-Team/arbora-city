// GAME-ENVIRONMENT-CLOCK-R003 — Time-based event triggers

import { getClockTickController } from './tick.ts';
import { getTimeOfDay } from './progress.ts';

/**
 * A clock event scheduled to trigger at a specific game time.
 */
export interface ClockEvent {
  /** Unique event identifier. */
  id: string;
  /** Hour at which the event triggers (0-23). */
  triggerHour: number;
  /** Minute at which the event triggers (0-59). */
  triggerMinute: number;
  /** Callback to execute. */
  onTrigger: () => void;
  /** Whether the event fires once or repeats daily. */
  oneTime: boolean;
  /** Whether the event has already fired. */
  fired: boolean;
}

/**
 * Manager for clock-based events.
 */
export class ClockEventManager {
  private events: ClockEvent[] = [];

  /** Schedule an event at a specific game time. */
  schedule(
    id: string,
    hour: number,
    minute: number,
    onTrigger: () => void,
    oneTime = false
  ): ClockEvent {
    const event: ClockEvent = {
      id,
      triggerHour: Math.max(0, Math.min(23, hour)),
      triggerMinute: Math.max(0, Math.min(59, minute)),
      onTrigger,
      oneTime,
      fired: false,
    };
    this.events.push(event);
    return event;
  }

  /** Check all events and fire those matching the current clock time. */
  checkEvents(totalMinutes: number): void {
    const time = getTimeOfDay(totalMinutes);
    const currentMinutes = time.hours * 60 + time.minutes;

    for (const event of this.events) {
      if (event.fired && event.oneTime) continue;

      const triggerMinutes = event.triggerHour * 60 + event.triggerMinute;

      // Fire when current time matches the event time (with ±1 minute tolerance)
      if (Math.abs(currentMinutes - triggerMinutes) <= 1) {
        event.onTrigger();
        if (event.oneTime) {
          event.fired = true;
        }
      }
    }
  }

  /** Register a callback with the tick controller to check events. */
  bindToTick(): void {
    const controller = getClockTickController();
    controller.onTick(() => {
      this.checkEvents(controller.getConfig().tickCount * controller.getConfig().timePerTick);
    });
  }

  /** Remove an event by ID. */
  removeEvent(id: string): void {
    this.events = this.events.filter((e) => e.id !== id);
  }

  /** Get all scheduled events. */
  getEvents(): ClockEvent[] {
    return [...this.events];
  }

  /** Clear all scheduled events. */
  clear(): void {
    this.events = [];
  }
}

let eventManager: ClockEventManager | null = null;

/** Get or create the singleton clock event manager. */
export function getClockEventManager(): ClockEventManager {
  if (!eventManager) {
    eventManager = new ClockEventManager();
  }
  return eventManager;
}
