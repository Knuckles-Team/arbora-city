// GAME-ENVIRONMENT-TIME-DISPLAY-R001 — In-game clock display on HUD

/**
 * Clock display state on the HUD.
 */
export interface ClockDisplayState {
  /** Whether the clock is visible on the HUD. */
  visible: boolean;
  /** Current time string formatted for display. */
  timeString: string;
  /** AM/PM indicator (for 12-hour format). */
  period: '' | 'AM' | 'PM';
}

/**
 * HUD clock display controller.
 */
export class ClockDisplayController {
  private state: ClockDisplayState;

  constructor() {
    this.state = { visible: true, timeString: '00:00', period: '' };
  }

  /**
   * Update the clock display with game time.
   * @param totalMinutes - Total game minutes
   * @param format - 12 or 24 hour format
   */
  updateDisplay(totalMinutes: number, format: 12 | 24): ClockDisplayState {
    const hours = Math.floor(totalMinutes / 60) % 24;
    const minutes = Math.floor(totalMinutes % 60);

    if (format === 24) {
      this.state.timeString = `${padZero(hours)}:${padZero(minutes)}`;
      this.state.period = '';
    } else {
      const period = hours >= 12 ? 'PM' : 'AM';
      const displayHours = hours % 12 || 12;
      this.state.timeString = `${displayHours}:${padZero(minutes)} ${period}`;
      this.state.period = period;
    }

    return { ...this.state };
  }

  /** Toggle the clock visibility. */
  toggleVisibility(): void {
    this.state.visible = !this.state.visible;
  }

  /** Get current display state. */
  getState(): ClockDisplayState {
    return { ...this.state };
  }
}

function padZero(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

let controller: ClockDisplayController | null = null;

/** Get or create the singleton clock display controller. */
export function getClockDisplayController(): ClockDisplayController {
  if (!controller) {
    controller = new ClockDisplayController();
  }
  return controller;
}
