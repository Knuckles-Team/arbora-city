/**
 * @file devSandbox.test.ts
 * @description CITY-PACKAGE-R009.2: `pnpm dev:sandbox` starts the micro
 * Arbora before the dev host, prints the launch line and stops cleanly.
 */
// spec: CITY-PACKAGE-R009.2
import { spawn } from 'node:child_process'
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const SCRIPT = join(REPO_ROOT, 'scripts', 'dev-sandbox.mjs')

/** Write a stub `arbora-sandbox` that logs each call; `up` prints the summary in STUB_SUMMARY. */
function stubSandbox(dir: string): void {
  const stub = join(dir, 'arbora-sandbox')
  writeFileSync(
    stub,
    `#!${process.execPath}
const { appendFileSync } = require('node:fs')
appendFileSync(process.env.STUB_LOG, process.argv.slice(2).join(' ') + '\\n')
if (process.argv[2] === 'up') process.stdout.write(process.env.STUB_SUMMARY + '\\n')
`,
  )
  chmodSync(stub, 0o755)
}

interface Run {
  code: number | null
  stdout: string
  stderr: string
}

/** Run the script; `onLine` sees each stdout line and may signal the child. */
function run(env: Record<string, string>, onLine?: (line: string, kill: (s: NodeJS.Signals) => void) => void): Promise<Run> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [SCRIPT, '--no-open'], {
      cwd: REPO_ROOT,
      env: { HOME: process.env.HOME ?? '/tmp', CITY_DEV_HOST_PORT: '0', CITY_DEV_PORT: '0', ...env },
    })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString()
      for (const line of chunk.toString().split('\n').filter(Boolean)) onLine?.(line, (s) => child.kill(s))
    })
    child.stderr.on('data', (chunk: Buffer) => (stderr += chunk.toString()))
    child.on('close', (code) => resolve({ code, stdout, stderr }))
  })
}

describe('pnpm dev:sandbox', () => {
  const dirs: string[] = []
  afterEach(() => {
    for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
  })

  // spec: CITY-PACKAGE-R009.2
  it('start_order_summary_and_clean_stop', async () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as { scripts: Record<string, string> }
    expect(pkg.scripts['dev:sandbox']).toBe('node scripts/dev-sandbox.mjs')

    const dir = mkdtempSync(join(tmpdir(), 'city-sandbox-'))
    dirs.push(dir)
    stubSandbox(dir)
    const log = join(dir, 'calls.log')
    const PATH = `${dir}:${dirname(process.execPath)}`
    const mcpUrl = 'http://127.0.0.1:9/mcp'

    // A healthy start: up first, then the host and the page; SIGTERM calls down once and exits 0.
    let launch: { page: string; arboraUrl: string; connectors: string[] } | null = null
    let hostScript = ''
    let callsAtLaunch = ''
    const ok = await run(
      { PATH, STUB_LOG: log, STUB_SUMMARY: JSON.stringify({ mcp_url: mcpUrl, connectors: ['files', 'notes'] }) },
      (line, kill) => {
        launch = JSON.parse(line) as typeof launch
        callsAtLaunch = readFileSync(log, 'utf8')
        // The page reaches the dev host through the dev server proxy.
        void fetch(new URL('/host.js', launch!.page))
          .then((r) => r.text())
          .then((text) => {
            hostScript = text
            kill('SIGTERM')
          })
      },
    )
    expect(ok.code, ok.stderr).toBe(0)
    expect(callsAtLaunch).toBe('up --fleet city-local --json\n')
    expect(launch).toMatchObject({ arboraUrl: mcpUrl, connectors: ['files', 'notes'] })
    expect(new URL(launch!.page).hostname).toBe('127.0.0.1')
    expect(new URL(launch!.page).searchParams.get('source')).toBe('host')
    expect(hostScript).toContain('window.arboraCityHost')
    expect(ok.stdout.trim().split('\n')).toHaveLength(1)
    expect(readFileSync(log, 'utf8')).toBe('up --fleet city-local --json\ndown\n')

    // An absent command exits 3.
    const missing = await run({ PATH: dirname(process.execPath) })
    expect(missing.code).toBe(3)
    expect(missing.stderr).toContain('SANDBOX_CLI_MISSING')
    expect(missing.stderr).toContain('uv tool install arbora')

    // A summary without mcp_url exits 4 with the summary text.
    const bad = await run({ PATH, STUB_LOG: log, STUB_SUMMARY: JSON.stringify({ status: 'degraded' }) })
    expect(bad.code).toBe(4)
    expect(bad.stderr).toContain('SANDBOX_START_FAILED')
    expect(bad.stderr).toContain('degraded')
  })
})
