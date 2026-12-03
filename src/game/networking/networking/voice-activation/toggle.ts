// <CITY-ONLINE-R005.1>
/** Toggles voice activation on or off. */
export class VoiceActivationToggle {
  private on = false;
  toggle(): boolean { this.on = !this.on; return this.on; }
  set(on: boolean): void { this.on = on; }
  get enabled(): boolean { return this.on; }
}
