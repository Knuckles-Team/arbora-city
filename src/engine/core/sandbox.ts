/**
 * The deliberately narrow, build-time posture for the local sandbox. It never
 * applies to a served build: Vite substitutes the flag at build time, and
 * callers must opt in with exactly `1` on a loopback host.
 */
// `import.meta.env` is absent when Node imports the engine headless (CITY-CONTROL-R004.7); that is never a sandbox.
export function isCitySandbox(
  value: string | undefined = import.meta.env?.VITE_CITY_SANDBOX,
  hostname = typeof window === 'undefined' ? '' : window.location.hostname,
): boolean {
  return import.meta.env?.DEV === true && value === '1' && ['localhost', '127.0.0.1', '[::1]'].includes(hostname)
}
