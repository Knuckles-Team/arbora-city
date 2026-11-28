/**
 * The deliberately narrow, build-time posture for the local sandbox. It never
 * applies to a served build: Vite substitutes the flag at build time, and
 * callers must opt in with exactly `1` on a loopback host.
 */
export function isCitySandbox(value = import.meta.env.VITE_CITY_SANDBOX, hostname = typeof window === 'undefined' ? '' : window.location.hostname) {
    return import.meta.env.DEV && value === '1' && ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
}
//# sourceMappingURL=sandbox.js.map