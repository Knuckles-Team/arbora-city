/**
 * The deliberately narrow, build-time posture for the local sandbox. It never
 * applies to a served build: Vite substitutes the flag at build time, and
 * callers must opt in with exactly `1` on a loopback host.
 */
// `import.meta.env` is absent when Node imports the engine headless (CITY-CONTROL-R004.7); that is never a sandbox.
export function isCitySandbox(
  value: string | undefined = import.meta.env?.VITE_CITY_SANDBOX,
  hostname = (globalThis as { location?: { hostname: string } }).location?.hostname ?? '',
): boolean {
  return import.meta.env?.DEV === true && value === '1' && ['localhost', '127.0.0.1', '[::1]'].includes(hostname)
}

/**
 * The query string of the page that mounted the city. The simulation worker has no `window`; the page hands it
 * its query string as the worker `name`, which is the page's context carried into the worker. The world seed
 * itself travels with the init command (CITY-RUNTIME-R002.4) — the worker never derives a seed from the query.
 */
export function pageSearch(): string {
  if (typeof window !== 'undefined') return window.location.search
  const scope = globalThis as { WorkerGlobalScope?: unknown; name?: string }
  return typeof scope.WorkerGlobalScope === 'undefined' ? '' : (scope.name ?? '')
}
