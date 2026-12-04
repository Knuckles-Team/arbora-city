/**
 * @file transport.ts
 * @description The one door to Arbora that a host injects. The package never
 * opens a connection itself (constitution R-I).
 */
export interface ArboraTransport {
  /** Invoke one Arbora operation by id and return its decoded result. */
  invoke(op: string, params: Record<string, unknown>): Promise<unknown>
}

import { SourceError } from './errors'

/** Why a transport call failed. */
export type TransportErrorCode = 'UNAVAILABLE' | 'REFUSED' | 'TIMEOUT'

/** A failed transport call: the door was shut, refused the call, or did not answer in time. */
export class TransportError extends SourceError {
  readonly code: TransportErrorCode
  readonly refusal?: string

  constructor(code: TransportErrorCode, message: string, refusal?: string) {
    super(code, message)
    this.name = 'TransportError'
    this.code = code
    this.refusal = refusal
  }
}
