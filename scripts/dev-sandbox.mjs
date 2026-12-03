/**
 * `pnpm dev:sandbox` (CITY-PACKAGE-R009.2): start a loopback micro Arbora
 * with `arbora-sandbox up`, then the dev host and the dev server, and open the
 * game on it. SIGINT or SIGTERM stops all three.
 *
 * Flags: `--fleet <profile>` (default `city-local`), `--seed <n>` and
 * `--scenario <id>` (passed to the page query), `--no-open`.
 */
import { spawn, spawnSync } from 'node:child_process'
import { openInBrowser, parseFlags, startDevSession } from './dev-host.mjs'

// spec: CITY-PACKAGE-R009.2
const flags = parseFlags(process.argv.slice(2))
const fleet = typeof flags.fleet === 'string' ? flags.fleet : 'city-local'

/** Print a refusal and exit with its code. */
function refuse(exitCode, code, detail) {
  process.stderr.write(`${code}: ${detail}\n`)
  process.exit(exitCode)
}

/** Run `arbora-sandbox up --fleet <profile> --json` and resolve with its exit status and output. */
function sandboxUp() {
  return new Promise((resolve) => {
    const child = spawn('arbora-sandbox', ['up', '--fleet', fleet, '--json'], { stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk) => (stdout += chunk))
    child.stderr.on('data', (chunk) => (stderr += chunk))
    child.once('error', (err) => resolve({ missing: err.code === 'ENOENT', status: null, stdout, stderr: String(err) }))
    child.once('close', (status) => resolve({ missing: false, status, stdout, stderr }))
  })
}

/** The summary object of `arbora-sandbox up --json`: the last JSON line of its output. */
function parseSummary(stdout) {
  const lines = stdout.trim().split(/\r?\n/).reverse()
  for (const line of lines) {
    try {
      const value = JSON.parse(line)
      if (value && typeof value === 'object') return value
    } catch {
      // not the summary line
    }
  }
  try {
    return JSON.parse(stdout)
  } catch {
    return null
  }
}

const up = await sandboxUp()
if (up.missing) refuse(3, 'SANDBOX_CLI_MISSING', 'arbora-sandbox is not on PATH; install it with: uv tool install arbora')
const summary = parseSummary(up.stdout)
if (up.status !== 0 || !summary || typeof summary.mcp_url !== 'string') {
  refuse(4, 'SANDBOX_START_FAILED', (up.stdout + up.stderr).trim() || `exit ${up.status}`)
}

let stopping = false
const sandboxDown = () => {
  spawnSync('arbora-sandbox', ['down'], { stdio: 'ignore' })
}

let session = null
async function stop() {
  if (stopping) return
  stopping = true
  try {
    await session?.close()
  } finally {
    sandboxDown()
    process.exit(0)
  }
}
process.on('SIGINT', () => void stop())
process.on('SIGTERM', () => void stop())

try {
  const query = {}
  if (typeof flags.seed === 'string') query.seed = flags.seed
  if (typeof flags.scenario === 'string') query.scenario = flags.scenario
  session = await startDevSession({ arboraUrl: summary.mcp_url, token: null, query })
} catch (err) {
  sandboxDown()
  refuse(4, 'SANDBOX_START_FAILED', err instanceof Error ? err.message : String(err))
}

const connectors = Array.isArray(summary.connectors) ? summary.connectors : []
process.stdout.write(`${JSON.stringify({ page: session.page, arboraUrl: summary.mcp_url, connectors })}\n`)
if (flags['no-open'] !== true) openInBrowser(session.page)
