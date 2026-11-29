// <SPEC-GAME-NETWORKING-VOICE-R003>

/**
 * Push-to-talk — toggles voice transmission based on key press state.
 */
export class PushToTalk {
  private isActive = false;
  private isHeld = false;
  private readonly onActivated: () => void;
  private readonly onDeactivated: () => void;

  constructor(options: {
    onActivated?: () => void;
    onDeactivated?: () => void;
  } = {}) {
    this.onActivated = options.onActivated ?? (() => {});
    this.onDeactivated = options.onDeactivated ?? (() => {});
  }

  /**
   * Toggle push-to-talk mode on or off.
   * In active mode, voice is sent when the key is held.
   * In inactive mode, voice is always off.
   */
  toggle(enabled: boolean): void {
    if (enabled) {
      this.isActive = true;
    } else {
      if (this.isHeld) {
        this.release();
      }
      this.isActive = false;
    }
  }

  /** Check if push-to-talk is enabled. */
  isEnabled(): boolean {
    return this.isActive;
  }

  /**
   * Key pressed — start transmitting.
   */
  press(): void {
    if (!this.isActive) return;
    if (this.isHeld) return;

    this.isHeld = true;
    this.onActivated();
  }

  /**
   * Key released — stop transmitting.
   */
  release(): void {
    if (!this.isHeld) return;
    this.isHeld = false;
    this.onDeactivated();
  }

  /** Get current transmission state. */
  isTransmitting(): boolean {
    return this.isHeld;
  }
}
