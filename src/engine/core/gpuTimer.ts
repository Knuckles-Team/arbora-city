/**
 * @file gpuTimer.ts
 * @description CITY-PERF-R010.3: GPU frame time from timestamp queries. When the adapter has the
 * `timestamp-query` feature the frame times come from WebGPU timestamp queries; without it, from the
 * WebGL2 timer-query extension when present; with neither, the value falls back to CPU frame time and
 * is marked `estimated`. p50 and p99 are reported over a ring of 120 frames, read at most once a
 * second, and a frame never blocks on a query result: `poll` pulls completed results without awaiting.
 * The render-loop wiring that calls this every frame and feeds the tier controller is CITY-PERF-R010.5.
 */
// spec: CITY-PERF-R010.3

/** The mechanism a frame's GPU time comes from; `estimated` is the CPU fallback. */
export type GpuTimeSource = 'query' | 'extension' | 'estimated'

/** The reading of the GPU frame time over the ring. */
export interface GpuTimeReading {
  /** The median GPU frame time in ms over the ring, null before the first completed sample. */
  p50: number | null
  /** The 99th percentile GPU frame time in ms over the ring, null before the first completed sample. */
  p99: number | null
  /** Where the samples came from. */
  source: GpuTimeSource
}

/**
 * The timing surface the renderer's GPU exposes. The render loop tags frame boundaries through
 * `begin`/`end` where the surface needs them (CITY-PERF-R010.5); `poll` pulls the most recent
 * completed frame time in ms and must never block.
 */
export interface GpuTimerSurface {
  readonly source: 'query' | 'extension'
  begin?(): void
  end?(): void
  poll(): number | null
}

/** The minimal device surface the query mechanism needs (structurally a WebGPU device). */
export interface TimestampDeviceLike {
  features: { has(name: string): boolean }
  createQuerySet(descriptor: { label: string; type: string; count: number }): unknown
  queue: {
    writeTimestamp(querySet: unknown, index: number): void
    resolveQuerySetAsync(querySet: unknown, first: number, count: number): Promise<Uint32Array>
  }
}

/** The minimal drawing-context surface the extension mechanism needs (structurally WebGL2). */
export interface TimerQueryGlLike {
  getExtension(name: string): unknown
  createQuery(): unknown
  beginQuery(target: number, query: unknown): void
  endQuery(target: number): void
  getQueryParameter?(query: unknown, pname: number): unknown
  getQueryResult?(query: unknown): unknown
  readonly QUERY_RESULT_AVAILABLE?: number
}

/** The ring capacity: the same 120-frame window the frame tracker and the pass timer use. */
const RING = 120
/** A reading is recomputed at most once a second, off the frame path. */
const RESOLVE_MS = 1000

export interface GpuTimer {
  /** Feed the CPU frame time in ms; the estimated fallback reports it. */
  frame(cpuMs: number): void
  /** Pull the latest reading. Synchronous and non-blocking; recomputes at most once a second. */
  resolve(): GpuTimeReading
  /** Attach the timing surface the renderer exposes (R010.5 wires this after detection). */
  configure(surface: GpuTimerSurface | null): void
  /** Clear the ring: tests and the fidelity hold start from an empty window. */
  reset(): void
}

export interface GpuTimerOptions {
  surface?: GpuTimerSurface | null
  now?: () => number
}

function createQuerySurface(device: TimestampDeviceLike): GpuTimerSurface {
  const querySet = device.createQuerySet({ label: 'city-frame-time', type: 'timestamp', count: 2 })
  let resolvedMs: number | null = null
  let inflight = false
  return {
    source: 'query',
    begin(): void {
      device.queue.writeTimestamp(querySet, 0)
    },
    end(): void {
      device.queue.writeTimestamp(querySet, 1)
      // One resolve in flight at a time; the result lands whenever the queue delivers it and
      // the next poll picks it up. No frame ever awaits this promise.
      if (inflight) return
      inflight = true
      device.queue
        .resolveQuerySetAsync(querySet, 0, 2)
        .then((buf) => {
          resolvedMs = (Number(buf[1]) - Number(buf[0])) / 1e6
          inflight = false
        })
        .catch(() => {
          inflight = false
        })
    },
    poll(): number | null {
      const ms = resolvedMs
      resolvedMs = null
      return ms !== null && Number.isFinite(ms) && ms >= 0 ? ms : null
    },
  }
}

function createExtensionSurface(gl: TimerQueryGlLike): GpuTimerSurface {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number } | null
  const query = ext ? gl.createQuery() : null
  let resolvedMs: number | null = null
  return {
    source: 'extension',
    begin(): void {
      if (ext && query !== null) gl.beginQuery(ext.TIME_ELAPSED_EXT, query)
    },
    end(): void {
      if (ext && query !== null) gl.endQuery(ext.TIME_ELAPSED_EXT)
    },
    poll(): number | null {
      // getQueryResult answers null while the query is not complete: never blocks, and the
      // result lands in a later poll.
      if (!ext || query === null || typeof gl.getQueryResult !== 'function') return resolvedMs
      const ns = gl.getQueryResult(query)
      if (typeof ns !== 'number' || !Number.isFinite(ns) || ns < 0) return resolvedMs
      resolvedMs = ns / 1e6
      return resolvedMs
    },
  }
}

/**
 * Probe the renderer's GPU for a timing surface, in the row's order: WebGPU timestamp queries
 * when the adapter has the feature, then the WebGL2 timer-query extension, else null (the CPU
 * fallback marks the value `estimated`).
 */
export function detectGpuTimerSurface(renderer: unknown): GpuTimerSurface | null {
  const device = (renderer as { backend?: { device?: TimestampDeviceLike } } | null)?.backend?.device
  if (device && device.features.has('timestamp-query')) return createQuerySurface(device)
  const gl = (renderer as { ctx?: TimerQueryGlLike | null } | null)?.ctx
  if (gl && typeof gl.getExtension === 'function' && gl.getExtension('EXT_disjoint_timer_query_webgl2')) {
    return createExtensionSurface(gl)
  }
  return null
}

/** The GPU frame timer. Without a configured surface it reports CPU frame time as `estimated`. */
export function createGpuTimer(opts: GpuTimerOptions = {}): GpuTimer {
  const now = opts.now ?? (() => performance.now())
  const ring = new Float64Array(RING)
  const scratch = new Float64Array(RING)
  let head = 0
  let fill = 0
  let surface: GpuTimerSurface | null = opts.surface ?? null
  let lastResolveMs = -Infinity
  let lastCpuMs = 0
  let lastReading: GpuTimeReading = { p50: null, p99: null, source: 'estimated' }

  function push(ms: number): void {
    if (!Number.isFinite(ms) || ms < 0) return
    ring[head] = ms
    head = (head + 1) % RING
    if (fill < RING) fill++
  }

  function recompute(source: GpuTimeSource): void {
    if (fill === 0) {
      lastReading = { p50: null, p99: null, source }
      return
    }
    scratch.set(ring.subarray(0, fill))
    // Sort only the filled slice: the rest of the scratch buffer holds padding zeros, and
    // sorting the whole buffer would sort those to the front.
    scratch.subarray(0, fill).sort()
    const at = (q: number): number => scratch[Math.min(fill - 1, Math.max(0, Math.ceil(q * fill) - 1))]
    lastReading = { p50: at(0.5), p99: at(0.99), source }
  }

  return {
    frame(cpuMs: number): void {
      lastCpuMs = Number.isFinite(cpuMs) && cpuMs >= 0 ? cpuMs : 0
    },
    resolve(): GpuTimeReading {
      const t = now()
      if (t - lastResolveMs < RESOLVE_MS) return lastReading
      lastResolveMs = t
      if (surface) {
        const ms = surface.poll()
        if (ms !== null) push(ms)
        recompute(surface.source)
      } else {
        push(lastCpuMs)
        recompute('estimated')
      }
      return lastReading
    },
    configure(next: GpuTimerSurface | null): void {
      surface = next
    },
    reset(): void {
      head = 0
      fill = 0
      ring.fill(0)
      lastReading = { p50: null, p99: null, source: 'estimated' }
    },
  }
}

/** The singleton the render loop resolves through (CITY-PERF-R010.5 wires its surface). */
export const gpuTimer: GpuTimer = createGpuTimer()
