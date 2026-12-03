/**
 * The loopback guard of the local development servers (CITY-PACKAGE-R004.1,
 * CITY-PACKAGE-R009.1). A development server binds 127.0.0.1, ::1 or
 * localhost only; any other address is refused before a socket opens.
 */

// spec: CITY-PACKAGE-R004.1
/** The addresses a development server may bind. */
export const LOOPBACK_HOSTS = Object.freeze(['127.0.0.1', '::1', 'localhost'])

/** The refusal a non-loopback bind address raises. */
export class DevHostNotLoopback extends Error {
  /** @param {unknown} host */
  constructor(host) {
    super(`DEV_HOST_NOT_LOOPBACK: refusing to bind ${String(host)}; use 127.0.0.1, ::1 or localhost`)
    this.name = 'DevHostNotLoopback'
    this.code = 'DEV_HOST_NOT_LOOPBACK'
    this.host = host
  }
}

/**
 * Throw `DEV_HOST_NOT_LOOPBACK` unless `host` is a loopback name.
 * @param {unknown} host
 * @returns {string}
 */
export function assertLoopback(host) {
  if (typeof host !== 'string' || !LOOPBACK_HOSTS.includes(host)) throw new DevHostNotLoopback(host)
  return host
}

/**
 * The value of `--host` in a command line: undefined when absent, `true` when
 * the flag has no value (Vite then binds every address), else the string.
 * @param {readonly string[]} argv
 * @returns {string | true | undefined}
 */
export function hostFromArgv(argv) {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg.startsWith('--host=')) return arg.slice('--host='.length)
    if (arg === '--host') {
      const next = argv[i + 1]
      return next === undefined || next.startsWith('-') ? true : next
    }
  }
  return undefined
}

/**
 * Refuse a non-loopback `--host` and exit 2 before any bind.
 * @param {readonly string[]} argv
 */
export function guardArgvOrExit(argv) {
  const host = hostFromArgv(argv)
  if (host === undefined) return
  try {
    assertLoopback(host)
  } catch (err) {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`)
    process.exit(2)
  }
}
