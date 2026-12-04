/**
 * @file perf-frame-stats.mjs
 * @description The pure arithmetic of the whole-frame measure (CITY-PERF-R014.6): percentiles of the frame intervals,
 * the shares of one CPU profile by section, and the cap read off a table of runs.
 */
// spec: CITY-PERF-R014.6

/** The 120 fps target: the p95 frame time the cap must hold. */
export const TARGET_P95_MS = 1000 / 120
/** The margin kept under the target when a cap is recommended. */
export const MARGIN = 0.2

/** The nearest-rank percentile `p` (0 to 100) of `values`; NaN when empty. */
export function percentile(values, p) {
  if (values.length === 0) return Number.NaN
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)]
}

/** The sections of a frame, in the order a stack is matched from its leaf. */
export const SECTIONS = ['crowd', 'particles', 'ui', 'render', 'other']

/** Which section a stack of `{ functionName, url }` frames (leaf first) belongs to; `idle` for the browser's own idle and GC nodes. */
export function sectionOf(stack) {
  for (const f of stack) {
    if (f.functionName === '__crowdUpdate') return 'crowd'
    if (/particle/i.test(f.url) || /particle/i.test(f.functionName)) return 'particles'
    if (/\/core\/ui\.ts/.test(f.url)) return 'ui'
    if (f.functionName === 'render' && /three|render3d\/scene/.test(f.url)) return 'render'
  }
  const leaf = stack[0]?.functionName ?? ''
  if (leaf === '(idle)') return 'idle'
  return 'other'
}

/**
 * The time of a CPU profile (`Profiler.stop` result) by section, in ms. Samples are attributed with `sectionOf`;
 * `idle` is the time the main thread waited, for the GPU or for the next frame.
 */
export function profileShares(profile) {
  const byId = new Map(profile.nodes.map((n) => [n.id, n]))
  const parent = new Map()
  for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id)
  const cache = new Map()
  const totals = Object.fromEntries([...SECTIONS, 'idle'].map((s) => [s, 0]))
  for (let i = 0; i < profile.samples.length; i++) {
    const id = profile.samples[i]
    let section = cache.get(id)
    if (section === undefined) {
      const stack = []
      for (let at = id; at !== undefined; at = parent.get(at)) stack.push(byId.get(at).callFrame)
      section = sectionOf(stack)
      cache.set(id, section)
    }
    totals[section] += (profile.timeDeltas[i] ?? 0) / 1000
  }
  return totals
}

/** One run summary from its frame intervals (ms) and the profile's section totals (ms). */
export function summarize(intervals, shares) {
  const busy = SECTIONS.reduce((sum, s) => sum + shares[s], 0)
  const all = busy + shares.idle
  const share = Object.fromEntries(SECTIONS.map((s) => [s, all > 0 ? shares[s] / all : 0]))
  return { frames: intervals.length, p50Ms: percentile(intervals, 50), p95Ms: percentile(intervals, 95), share, idleShare: all > 0 ? shares.idle / all : 0 }
}

/** The highest crowd size in `runs` whose p95 stays within `TARGET_P95_MS * (1 - MARGIN)`; null when none does. */
export function recommendCap(runs, targetMs = TARGET_P95_MS, margin = MARGIN) {
  const limit = targetMs * (1 - margin)
  const ok = runs.filter((r) => r.p95Ms <= limit).map((r) => r.crowd)
  return ok.length ? Math.max(...ok) : null
}
