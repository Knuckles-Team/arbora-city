// <GAME-NETWORKING-VOICE-ACT-R002>
/** Sets the voice activation threshold (0..1). */
export class ThresholdSetter {
  private level = 0.2;
  set(level: number): void { this.level = Math.min(1, Math.max(0, level)); }
  get(): number { return this.level; }
  isActive(amplitude: number): boolean { return amplitude >= this.level; }
}
