// GAME-ENVIRONMENT-TIME-DISPLAY-R002 — 12/24 hour clock format

/**
 * Clock format settings.
 */
export interface ClockFormatConfig {
  /** 12 or 24 hour format. */
  format: 12 | 24;
  /** Whether to show the AM/PM indicator. */
  showPeriod: boolean;
}

/**
 * Clock format controller.
 */
export class ClockFormatController {
  private config: ClockFormatConfig;

  constructor() {
    this.config = { format: 24, showPeriod: false };
  }

  /** Set the clock format (12 or 24). */
  setFormat(format: 12 | 24): void {
    this.config.format = format;
    this.config.showPeriod = format === 12;
  }

  /** Get the current format. */
  getFormat(): 12 | 24 {
    return this.config.format;
  }

  /** Get the full format config. */
  getConfig(): ClockFormatConfig {
    return { ...this.config };
  }

  /** Toggle between 12 and 24 hour format. */
  toggle(): void {
    this.setFormat(this.config.format === 24 ? 12 : 24);
  }
}

let controller: ClockFormatController | null = null;

/** Get or create the singleton clock format controller. */
export function getClockFormatController(): ClockFormatController {
  if (!controller) {
    controller = new ClockFormatController();
  }
  return controller;
}
