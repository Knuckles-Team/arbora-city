// <GAME-NETWORKING-VOICE-ACT-R001>
export type ActivationType = 'push-to-talk' | 'voice-activated' | 'always-on';

/** Sets the voice activation type. */
export class ActivationTypeSetter {
  private current: ActivationType = 'push-to-talk';
  set(type: ActivationType): void { this.current = type; }
  get(): ActivationType { return this.current; }
}
