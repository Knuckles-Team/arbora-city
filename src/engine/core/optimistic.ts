// spec: —
// Optimistic UI: the player sees the effect of a command before the engine
// confirms it. This is a small, pure state machine; wiring it into the control
// surface and the HUD is spec work (see docs/concepts.md).

export type OptimisticState = 'idle' | 'pending' | 'applied' | 'failed'

export class IllegalStateError extends Error {}

/**
 * One optimistic action: a preview the player sees immediately, reconciled
 * when the engine confirms or refuses it.
 */
export class OptimisticAction {
  state: OptimisticState = 'idle'
  private _preview: unknown = null

  readonly label: string

  constructor(label: string = 'action') {
    this.label = label
  }

  /** The value the player sees now — the preview, or nothing before apply. */
  preview<T>(): T | null {
    return this.state === 'pending' || this.state === 'applied' ? (this._preview as T) : null
  }

  /** Apply the optimistic preview. A fresh preview only replaces a pending one. */
  apply<T>(preview: T): void {
    if (this.state === 'applied' || this.state === 'failed') {
      throw new IllegalStateError(`optimistic ${this.label}: cannot apply after ${this.state}`)
    }
    this._preview = preview
    this.state = 'pending'
  }

  /** The engine confirmed the action. The preview becomes the real value. */
  confirm(): void {
    if (this.state !== 'pending') throw new IllegalStateError(`optimistic ${this.label}: confirm from ${this.state}`)
    this.state = 'applied'
  }

  /** The engine refused the action. The preview is discarded by the caller. */
  fail(_reason?: string): void {
    if (this.state !== 'pending') throw new IllegalStateError(`optimistic ${this.label}: fail from ${this.state}`)
    this._preview = null
    this.state = 'failed'
  }

  reset(): void {
    this._preview = null
    this.state = 'idle'
  }
}
