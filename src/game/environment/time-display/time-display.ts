// GAME-ENVIRONMENT-TIME-DISPLAY-R001 — Clock display on HUD
// GAME-ENVIRONMENT-TIME-DISPLAY-R002 — 12/24 hour clock format
// GAME-ENVIRONMENT-TIME-DISPLAY-R003 — Clock placement on minimap

/** Clock format. */
export const ClockFormat = {
  Hour12: 12,
  Hour24: 24,
} as const;
export type ClockFormat = (typeof ClockFormat)[keyof typeof ClockFormat];

/** Clock display settings. */
export interface ClockDisplay {
  /** Format: 12 or 24 hour. */
  format: ClockFormat;
  /** Show seconds. */
  showSeconds: boolean;
  /** Clock position (relative to HUD or minimap). */
  position: ClockPosition;
  /** Whether the clock is visible. */
  visible: boolean;
}

/** Clock position. */
export const ClockPosition = {
  TopLeft: 'top_left',
  TopRight: 'top_right',
  BottomLeft: 'bottom_left',
  BottomRight: 'bottom_right',
  Minimap: 'minimap',
} as const;
export type ClockPosition = (typeof ClockPosition)[keyof typeof ClockPosition];

/** Time display renderer. */
export class TimeDisplay {
  private settings: ClockDisplay = {
    format: ClockFormat.Hour24,
    showSeconds: false,
    position: ClockPosition.TopRight,
    visible: true,
  };

  /**
   * Display the in-game clock time on HUD.
   * Returns the formatted time string.
   */
  displayTime(hours: number, minutes: number, seconds: number = 0): string {
    if (!this.settings.visible) return '';

    let h = hours % 24;
    let period = '';

    if (this.settings.format === ClockFormat.Hour12) {
      period = h >= 12 ? ' PM' : ' AM';
      h = h % 12 || 12;
    }

    const hStr = h.toString();
    const mStr = minutes.toString().padStart(2, '0');

    if (this.settings.showSeconds) {
      const sStr = seconds.toString().padStart(2, '0');
      return `${hStr}:${mStr}:${sStr}${period}`;
    }

    return `${hStr}:${mStr}${period}`;
  }

  /**
   * Set 12 or 24 hour clock format.
   */
  setFormat(format: ClockFormat): void {
    this.settings.format = format;
  }

  /**
   * Place the clock on the minimap.
   */
  setMinimapPosition(): void {
    this.settings.position = ClockPosition.Minimap;
  }

  /**
   * Get current clock settings.
   */
  getSettings(): ClockDisplay {
    return this.settings;
  }

  /**
   * Toggle clock visibility.
   */
  setVisible(visible: boolean): void {
    this.settings.visible = visible;
  }

  /**
   * Get clock position.
   */
  getPosition(): ClockPosition {
    return this.settings.position;
  }
}
