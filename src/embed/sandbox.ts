/**
 * @file sandbox.ts
 * @description Sandbox transport: connects to a local Arbora instance via
 * WebSocket (JSON-RPC 2.0) so the embed page drives a live city during
 * development and debugging. Implements the ArboraTransport interface so the
 * same createArboraSource() flow works in sandbox as in production.
 *
 * State machine: UNCONNECTED → CONNECTING → OPEN → CLOSED (terminal)
 *                                     ↘ FAILED (terminal)
 *
 * The WebSocket is created LAZILY in invoke() so the constructor never
 * crashes the dev server even when Arbora is unreachable.
 */
import type { ArboraTransport } from '../source/transport'

type State = 'UNCONNECTED' | 'CONNECTING' | 'OPEN' | 'CLOSED' | 'FAILED'

export class SandboxTransport implements ArboraTransport {
  private ws: WebSocket | null = null
  private url: string
  private state: State = 'UNCONNECTED'
  private pending = new Map<number, {
    resolve: (value: unknown) => void
    reject: (reason: Error) => void
  }>()
  private nextId = 1

  constructor(url?: string) {
    this.url = url ?? 'ws://localhost:8000'
  }

  private _ensureWs(): void {
    if (this.ws) return
    this.state = 'CONNECTING'
    this.ws = new WebSocket(this.url)
    this.ws.onopen = () => { this.state = 'OPEN' }
    this.ws.onmessage = (evt: MessageEvent) => {
      try {
        const msg = JSON.parse(evt.data)
        if (msg.id !== undefined && this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id)!
          this.pending.delete(msg.id)
          if (msg.error) {
            const errMsg = msg.error.message ?? String(msg.error)
            reject(new Error(`Arbora error: ${errMsg}`))
          } else {
            resolve(msg.result)
          }
        }
      } catch { /* silent */ }
    }
    this.ws.onerror = () => { /* always followed by onclose */ }
    this.ws.onclose = () => {
      this.ws = null
      this.pending.forEach(({ reject }) => {
        reject(new Error('Sandbox transport disconnected'))
      })
      this.pending.clear()
      this.state = this.state === 'CONNECTING' ? 'FAILED' : 'CLOSED'
    }
  }

  async invoke(
    op: string,
    params: Record<string, unknown>,
  ): Promise<unknown> {
    // Terminal states
    if (this.state === 'FAILED' || this.state === 'CLOSED') {
      throw new Error(`SandboxTransport not connected (state=${this.state})`)
    }

    // Already connected
    if (this.state === 'OPEN' && this.ws) {
      return new Promise<unknown>((resolve, reject) => {
        const id = this.nextId++
        this.pending.set(id, { resolve, reject })
        this.ws!.send(JSON.stringify({ jsonrpc: '2.0', id, method: op, params }))
      })
    }

    // UNCONNECTED → CONNECTING
    this._ensureWs()
    return new Promise<unknown>((resolve, reject) => {
      let done = false
      const timer = setTimeout(() => {
        done = true
        reject(new Error('SandboxTransport connect timed out'))
      }, 5000)

      if (!this.ws) {
        clearTimeout(timer)
        done = true
        reject(new Error('SandboxTransport: ws null'))
        return
      }

      const ws = this.ws
      const savedClose = ws.onclose
      const savedOpen = ws.onopen

      ws.onopen = () => {
        clearTimeout(timer)
        done = true
        // Re-bind the original handler (if any)
        if (savedOpen) savedOpen.call(ws, new Event('open'))
        resolve(this._doSend(op, params))
      }

      ws.onclose = (ev: CloseEvent) => {
        clearTimeout(timer)
        if (!done) {
          done = true
          reject(new Error('SandboxTransport connect failed'))
        }
        if (savedClose) savedClose.call(ws, ev)
      }
    })
  }

  private _doSend(
    op: string, params: Record<string, unknown>,
  ): Promise<unknown> {
    return new Promise<unknown>((resolve, reject) => {
      if (!this.ws) { reject(new Error('SandboxTransport not connected')); return }
      const id = this.nextId++
      this.pending.set(id, { resolve, reject })
      this.ws.send(JSON.stringify({ jsonrpc: '2.0', id, method: op, params }))
    })
  }

  disconnect(): void {
    this.pending.forEach(({ reject }) => reject(new Error('transport disconnected')))
    this.pending.clear()
    try { this.ws?.close() } catch { /* ignore */ }
    this.ws = null
    this.state = 'CLOSED'
  }

  static async test(url: string, timeoutMs = 2000): Promise<boolean> {
    return new Promise((resolve) => {
      const ws = new WebSocket(url)
      const timer = setTimeout(() => { ws.close(); resolve(false) }, timeoutMs)
      ws.onopen = () => { clearTimeout(timer); ws.close(); resolve(true) }
      ws.onerror = () => { clearTimeout(timer); ws.close(); resolve(false) }
    })
  }
}
