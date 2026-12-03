/**
 * @file devLive.test.ts
 * @description CITY-PACKAGE-R009.3: `pnpm dev:live` signs in with PKCE,
 * refreshes a token near expiry and keeps the token in a private file.
 */
// spec: CITY-PACKAGE-R009.3
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const SCRIPT = join(REPO_ROOT, 'scripts', 'dev-live.mjs')
const jwt = (claims: object): string =>
  `${Buffer.from('{"alg":"none"}').toString('base64url')}.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.sig`
const ACCESS = jwt({ sub: 'dev-user-7', n: 'first' })
const REFRESHED = jwt({ sub: 'dev-user-7', n: 'refreshed' })

interface Stub {
  server: Server
  base: string
  authorizeHits: number
  refreshHits: number
  verifierOk: boolean | null
  wrongState: boolean
}

/** A stub protected resource and authorization server on one port. */
async function stubAuth(): Promise<Stub> {
  const stub = { authorizeHits: 0, refreshHits: 0, verifierOk: null, wrongState: false } as Stub
  let challenge = ''
  stub.server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', stub.base)
    const json = (body: unknown, status = 200): void => {
      res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body))
    }
    if (url.pathname === '/.well-known/oauth-protected-resource') return json({ resource: `${stub.base}/mcp`, authorization_servers: [`${stub.base}/realms/dev`] })
    if (url.pathname === '/.well-known/oauth-authorization-server/realms/dev') {
      return json({ issuer: `${stub.base}/realms/dev`, authorization_endpoint: `${stub.base}/authorize`, token_endpoint: `${stub.base}/token` })
    }
    if (url.pathname === '/authorize') {
      stub.authorizeHits++
      expect(url.searchParams.get('code_challenge_method')).toBe('S256')
      expect(url.searchParams.get('client_id')).toBe('arbora-native-mcp')
      expect(url.searchParams.get('scope')).toBe('openid offline_access')
      challenge = url.searchParams.get('code_challenge') ?? ''
      const redirect = new URL(url.searchParams.get('redirect_uri') ?? '')
      redirect.searchParams.set('code', 'code-1')
      redirect.searchParams.set('state', stub.wrongState ? 'forged' : (url.searchParams.get('state') ?? ''))
      res.writeHead(302, { Location: redirect.href }).end()
      return
    }
    if (url.pathname === '/token') {
      let text = ''
      req.on('data', (c) => (text += c))
      req.on('end', () => {
        const form = new URLSearchParams(text)
        if (form.get('grant_type') === 'authorization_code') {
          const verifier = form.get('code_verifier') ?? ''
          stub.verifierOk = verifier.length === 64 && createHash('sha256').update(verifier).digest('base64url') === challenge
          return json({ access_token: ACCESS, refresh_token: 'refresh-1', expires_in: 3600, token_type: 'Bearer' })
        }
        stub.refreshHits++
        if (form.get('refresh_token') !== 'refresh-1') return json({ error: 'invalid_grant' }, 400)
        return json({ access_token: REFRESHED, refresh_token: 'refresh-2', expires_in: 3600 })
      })
      return
    }
    json({ error: 'not found' }, 404)
  })
  await new Promise<void>((r) => stub.server.listen(0, '127.0.0.1', r))
  stub.base = `http://127.0.0.1:${(stub.server.address() as AddressInfo).port}`
  return stub
}

interface Run {
  code: number | null
  stdout: string
  stderr: string
}

/** Run the script; follow the printed sign-in URL like a browser; stop after the launch line. */
function run(env: Record<string, string>, args: string[] = ['--no-open']): Promise<Run> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [SCRIPT, ...args], {
      cwd: REPO_ROOT,
      env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '/tmp', CITY_DEV_HOST_PORT: '0', CITY_DEV_PORT: '0', ...env },
    })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (c: Buffer) => {
      stdout += c.toString()
      if (stdout.includes('\n')) child.kill('SIGTERM')
    })
    child.stderr.on('data', (c: Buffer) => {
      stderr += c.toString()
      const match = /Sign in at: (\S+)/.exec(c.toString())
      if (match) void fetch(match[1]).catch(() => undefined)
    })
    child.on('close', (code) => resolve({ code, stdout, stderr }))
  })
}

describe('pnpm dev:live', () => {
  let stub: Stub | null = null
  let state = ''
  afterEach(async () => {
    stub?.server.closeAllConnections()
    await new Promise((r) => (stub ? stub.server.close(r) : r(undefined)))
    if (state) rmSync(state, { recursive: true, force: true })
  })

  // spec: CITY-PACKAGE-R009.3
  it('pkce_login_refresh_and_private_token_file', async () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as { scripts: Record<string, string> }
    expect(pkg.scripts['dev:live']).toBe('node scripts/dev-live.mjs')
    stub = await stubAuth()
    state = mkdtempSync(join(tmpdir(), 'city-live-'))
    const tokenFile = join(state, 'arbora-city', 'token.json')
    const env = { ARBORA_URL: `${stub.base}/mcp`, XDG_STATE_HOME: state }

    // Without ARBORA_URL the script exits 2.
    const noUrl = await run({ XDG_STATE_HOME: state })
    expect(noUrl.code).toBe(2)
    expect(noUrl.stderr).toContain('ARBORA_URL_REQUIRED')

    // A login sends an S256 challenge that matches the verifier and stores a 0600 file.
    const first = await run(env)
    expect(first.code, first.stderr).toBe(0)
    expect(stub.authorizeHits).toBe(1)
    expect(stub.verifierOk).toBe(true)
    expect(statSync(tokenFile).mode & 0o777).toBe(0o600)
    expect(JSON.parse(readFileSync(tokenFile, 'utf8'))).toMatchObject({ access_token: ACCESS, refresh_token: 'refresh-1' })
    const launch = JSON.parse(first.stdout.trim()) as { page: string; arboraUrl: string; subject: string }
    expect(launch).toMatchObject({ arboraUrl: `${stub.base}/mcp`, subject: 'dev-user-7' })
    expect(new URL(launch.page).searchParams.get('source')).toBe('host')
    for (const secret of [ACCESS, 'refresh-1']) expect(first.stdout).not.toContain(secret)

    // A token 30 s from expiry refreshes without a new login.
    const record = JSON.parse(readFileSync(tokenFile, 'utf8')) as Record<string, unknown>
    writeFileSync(tokenFile, JSON.stringify({ ...record, expires_at: Math.floor(Date.now() / 1000) + 30 }), { mode: 0o600 })
    const second = await run(env)
    expect(second.code, second.stderr).toBe(0)
    expect(stub.authorizeHits).toBe(1)
    expect(stub.refreshHits).toBe(1)
    expect(JSON.parse(readFileSync(tokenFile, 'utf8'))).toMatchObject({ access_token: REFRESHED, refresh_token: 'refresh-2' })
    expect(statSync(tokenFile).mode & 0o777).toBe(0o600)
    for (const secret of [REFRESHED, 'refresh-2']) expect(second.stdout).not.toContain(secret)

    // A mismatched state exits 5.
    rmSync(tokenFile)
    stub.wrongState = true
    const forged = await run(env)
    expect(forged.code).toBe(5)
    expect(forged.stderr).toContain('LOGIN_STATE_MISMATCH')
    expect(existsSync(tokenFile)).toBe(false)

    // --logout removes the file and exits 0.
    mkdirSync(join(state, 'arbora-city'), { recursive: true })
    writeFileSync(tokenFile, '{}', { mode: 0o600 })
    const out = await run(env, ['--logout'])
    expect(out.code).toBe(0)
    expect(existsSync(tokenFile)).toBe(false)
  })
})
