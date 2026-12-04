// spec: —
// Game-feel primitives: coyote time, hitstop / impact frame.
//
// These are pure, allocation-free state machines. Nothing in the tick or the
// movement systems reads them yet: wiring is spec work (see docs/concepts.md).
// They are here so the mechanics are named, testable and reusable rather than
// re-invented inline each time a feeling is needed.

/**
 * Coyote time — how long a jump input still lands after the character leaves
 * the ground. A grounded jump always lands; an airborne jump lands within
 * `graceMs` of leaving the ground. After the window the input is spent.
 */
export class CoyoteWindow {
  private _enteredAirAtMs: number | null = null

  readonly graceMs: number

  constructor(graceMs: number = 100) {
    if (graceMs < 0) throw new RangeError('graceMs must be >= 0')
    this.graceMs = graceMs
  }

  /** The character just left the ground at `nowMs`. */
  leaveGround(nowMs: number): void {
    this._enteredAirAtMs = nowMs
  }

  /** The character landed again. */
  land(_nowMs: number): void {
    this._enteredAirAtMs = null
  }

  grounded(): boolean {
    return this._enteredAirAtMs === null
  }

  /** The milliseconds of grace left at `nowMs`; 0 when grounded or spent. */
  remainingGraceMs(nowMs: number): number {
    if (this._enteredAirAtMs === null) return 0
    return Math.max(0, this.graceMs - (nowMs - this._enteredAirAtMs))
  }

  /** A jump input is honored while grounded or within the grace window. */
  allowsJump(nowMs: number): boolean {
    return this.grounded() || this.remainingGraceMs(nowMs) > 0
  }
}

/**
 * Hitstop — the simulation freeze that lands the moment of impact. While a
 * freeze is active the sim must not advance its clock; the freeze opens at a
 * named frame (the impact frame) and releases `freezeMs` later.
 */
export class Hitstop {
  private _freezeStartMs: number | null = null
  private _freezeEndMs: number | null = null
  private _impactAtFrame: number | null = null

  readonly freezeMs: number

  constructor(freezeMs: number = 100) {
    if (freezeMs < 0) throw new RangeError('freezeMs must be >= 0')
    this.freezeMs = freezeMs
  }

  /** An impact lands at frame `atFrame`, at time `nowMs`. */
  impact(atFrame: number, nowMs: number): void {
    this._impactAtFrame = atFrame
    this._freezeStartMs = nowMs
    this._freezeEndMs = nowMs + this.freezeMs
  }

  /** The frame the impact landed at, or null if no impact has landed. */
  impactFrame(): number | null {
    return this._impactAtFrame
  }

  /** True while the freeze is active at `nowMs`. */
  isFrozen(nowMs: number): boolean {
    return this._freezeStartMs !== null && nowMs < (this._freezeEndMs ?? Infinity)
  }

  /** The timestamp the freeze releases at, or null when it has not started. */
  untilMs(): number | null {
    return this._freezeEndMs
  }

  /** Release the freeze early (e.g. the impact was cancelled). */
  release(): void {
    this._freezeStartMs = null
    this._freezeEndMs = null
    this._impactAtFrame = null
  }
}
