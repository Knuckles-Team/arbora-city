/**
 * @file perf-frame-stats.mjs
 * @description The pure arithmetic of the whole-frame measure (CITY-PERF-R014.6): percentiles of the frame intervals,
 * the time of one CPU profile by section, the assertions a run is checked against (CITY-PERF-R016), and the cap read
 * off a table of runs.
 */
// spec: CITY-PERF-R014.6
// spec: CITY-PERF-R016

/** The 120 fps target: the p95 frame time the cap must hold. */
export const TARGET_P95_MS = 1000 / 120
/** The margin kept under the target when a cap is recommended. */
export const MARGIN = 0.2
/** The p95 of the empty city on the reference GPU that CITY-PERF-R016 reaches: the target less the margin. */
export const EMPTY_CITY_P95_MS = TARGET_P95_MS * (1 - MARGIN)

/** The nearest-rank percentile `p` (0 to 100) of `values`; NaN when empty. */
export function percentile(values, p) {
  if (values.length === 0) return Number.NaN
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)]
}

/**
 * The sections of a frame. `crowd` is the stand-in crowd update, `particles` every particle function, `ui` the
 * interface and labels, `matrices` the scene-graph matrix updates, `shadow` the shadow-map pass, `post` the
 * post-process passes, `traversal` culling and sorting, `draw` the per-object submission of the renderer, `app` the
 * city's own per-frame scene updates, and `other` the rest.
 */
export const SECTIONS = ['crowd', 'particles', 'ui', 'matrices', 'shadow', 'post', 'traversal', 'draw', 'app', 'other']

const MATRIX_NAMES = /^(updateMatrixWorld|updateWorldMatrix|updateMatrix|compose|decompose|multiplyMatrices)$/
const TRAVERSAL_NAMES = /^(_projectObject|_getChildren|projectObject|painterSort|reversePainterSort)$/
const APP_URLS = /render3d\/(characters|buildings|traffic|roads|junction|picking|firstPerson|water|scene)|core\/ecosystem\.ts/
const THREE_URLS = /three\.webgpu|three\.core|three_webgpu|deps\/three\.js/

/** Which section a stack of `{ functionName, url }` frames (leaf first) belongs to; `idle` for the browser's own idle nodes. */
export function sectionOf(stack) {
  let found = null
  for (const f of stack) {
    if (f.functionName === '__crowdUpdate') found = 'crowd'
    else if (/particle/i.test(f.url) || /particle/i.test(f.functionName)) found = 'particles'
    else if (/\/core\/ui\.ts|labelLayer|\/labels\.ts/.test(f.url)) found = 'ui'
    else if (MATRIX_NAMES.test(f.functionName)) found = 'matrices'
    else if (TRAVERSAL_NAMES.test(f.functionName)) found = 'traversal'
    else if (/Bloom|FXAA|scene3d\/pipeline\.ts/.test(f.url)) found = 'post'
    else if (THREE_URLS.test(f.url)) found = 'draw'
    else if (APP_URLS.test(f.url) && f.functionName !== 'render') found = 'app'
    if (found) break
  }
  if ((found === 'draw' || found === 'traversal') && stack.some((f) => /renderShadow|updateShadow/.test(f.functionName))) return 'shadow'
  if (found === 'draw' && stack.some((f) => /Bloom/.test(f.url))) return 'post'
  if (found) return found
  return stack[0]?.functionName === '(idle)' ? 'idle' : 'other'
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

/**
 * One run summary from its frame intervals (ms, measured without the profiler) and the profile's section totals (ms, over
 * `profiledFrames` frames): the percentiles, each section's share of the profiled time, and each section's time per frame in ms.
 */
export function summarize(intervals, shares, profiledFrames = intervals.length) {
  const busy = SECTIONS.reduce((sum, s) => sum + shares[s], 0)
  const all = busy + shares.idle
  const share = Object.fromEntries(SECTIONS.map((s) => [s, all > 0 ? shares[s] / all : 0]))
  const msPerFrame = Object.fromEntries(SECTIONS.map((s) => [s, profiledFrames > 0 ? shares[s] / profiledFrames : 0]))
  return { frames: intervals.length, p50Ms: percentile(intervals, 50), p95Ms: percentile(intervals, 95), share, msPerFrame, idleShare: all > 0 ? shares.idle / all : 0 }
}

/** The highest crowd size in `runs` whose p95 stays within `TARGET_P95_MS * (1 - MARGIN)`; null when none does. */
export function recommendCap(runs, targetMs = TARGET_P95_MS, margin = MARGIN) {
  const limit = targetMs * (1 - margin)
  const ok = runs.filter((r) => r.p95Ms <= limit).map((r) => r.crowd)
  return ok.length ? Math.max(...ok) : null
}

/**
 * Parse one assertion `name<=value` (CITY-PERF-R016): `name` is `p50`, `p95`, a section name (its ms per frame), or a
 * census count (`renderObjects`, `meshes`, `autoMatrixObjects`, `shadowCasters`).
 */
export function parseAssertion(text) {
  const m = /^([A-Za-z0-9]+)<=([0-9.]+)$/.exec(text)
  if (!m) throw new Error(`PERF_ASSERTION_INVALID: ${text}`)
  return { name: m[1], max: Number(m[2]) }
}

/** The value an assertion name reads from a run summary, or NaN when the run has no such number. */
export function assertionValue(run, name) {
  if (name === 'p50') return run.p50Ms
  if (name === 'p95') return run.p95Ms
  if (SECTIONS.includes(name)) return run.msPerFrame?.[name] ?? Number.NaN
  return run.census?.[name] ?? Number.NaN
}

/** The failures of `assertions` (texts) over one run: `{ assertion, value }` for each one that exceeds its maximum or has no value. */
export function checkAssertions(run, assertions) {
  const failures = []
  for (const text of assertions) {
    const { name, max } = parseAssertion(text)
    const value = assertionValue(run, name)
    if (!(value <= max)) failures.push({ assertion: text, value })
  }
  return failures
}
