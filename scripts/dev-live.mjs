/**
 * `pnpm dev:live` (CITY-PACKAGE-R009.3): sign the developer in to the live
 * Arbora with the OAuth 2.0 authorization code flow and PKCE, keep the token
 * in a private file on this machine, and open the game through the dev host.
 * The token never reaches stdout, the page or a log line. Node built-ins only.
 *
 * Environment: `ARBORA_URL` (the live MCP URL, required), `ARBORA_CLIENT_ID`
 * (default `arbora-native-mcp`), `XDG_STATE_HOME`. Flags: `--logout`, `--no-open`.
 */
import { createHash, randomBytes } from 'node:crypto'
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { openInBrowser, parseFlags, startDevSession } from './dev-host.mjs'

// spec: CITY-PACKAGE-R009.3
const CALLBACK_PORT = 33418
const REDIRECT_URI = `http://localhost:${CALLBACK_PORT}/callback`
const SCOPE = 'openid offline_access'
const REFRESH_MARGIN_S = 60
const LOGIN_WAIT_MS = 5 * 60_000

const flags = parseFlags(process.argv.slice(2))
const clientId = process.env.ARBORA_CLIENT_ID || 'arbora-native-mcp'
const stateHome = process.env.XDG_STATE_HOME || join(homedir(), '.local', 'state')
const tokenPath = join(stateHome, 'arbora-city', 'token.json')

/** Print a refusal and exit with its code. */
function refuse(exitCode, code, detail) {
  process.stderr.write(`${code}: ${detail}\n`)
  process.exit(exitCode)
}

const nowS = () => Math.floor(Date.now() / 1000)

/** The stored token, or null. */
function readStored() {
  try {
    return JSON.parse(readFileSync(tokenPath, 'utf8'))
  } catch {
    return null
  }
}

/** Store the token response in a 0600 file. */
function store(response, previous) {
  const record = {
    access_token: response.access_token,
    refresh_token: response.refresh_token ?? previous?.refresh_token ?? null,
    id_token: response.id_token ?? previous?.id_token ?? null,
    token_type: response.token_type ?? 'Bearer',
    expires_at: nowS() + Number(response.expires_in ?? 300),
  }
  mkdirSync(dirname(tokenPath), { recursive: true, mode: 0o700 })
  writeFileSync(tokenPath, `${JSON.stringify(record, null, 2)}\n`, { mode: 0o600 })
  chmodSync(tokenPath, 0o600)
  return record
}

/** The `sub` claim of a JWT, or null. */
function subjectOf(jwt) {
  if (typeof jwt !== 'string') return null
  try {
    return JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8')).sub ?? null
  } catch {
    return null
  }
}

async function getJson(url) {
  const response = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response.json()
}

/** The protected resource metadata, then the authorization server metadata it names. */
async function discover(arboraUrl) {
  const origin = new URL(arboraUrl).origin
  const resource = await getJson(`${origin}/.well-known/oauth-protected-resource`)
  const issuer = resource.authorization_servers?.[0]
  if (typeof issuer !== 'string') throw new Error('the protected resource names no authorization server')
  const issuerUrl = new URL(issuer)
  const path = issuerUrl.pathname.replace(/\/$/, '')
  const candidates = [
    `${issuerUrl.origin}/.well-known/oauth-authorization-server${path}`,
    `${issuerUrl.origin}${path}/.well-known/oauth-authorization-server`,
    `${issuerUrl.origin}${path}/.well-known/openid-configuration`,
  ]
  for (const candidate of [...new Set(candidates)]) {
    try {
      const meta = await getJson(candidate)
      if (meta.authorization_endpoint && meta.token_endpoint) return meta
    } catch {
      // try the next well-known location
    }
  }
  throw new Error(`no authorization server metadata for ${issuer}`)
}

async function tokenRequest(meta, form) {
  const response = await fetch(meta.token_endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ client_id: clientId, ...form }).toString(),
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body?.access_token) throw new Error(`token endpoint refused: ${body?.error ?? response.status}`)
  return body
}

/** Wait for one `GET /callback` on the loopback redirect port. */
function awaitCallback() {
  return new Promise((resolve, reject) => {
    const servers = []
    let done = false
    const finish = (fn, value) => {
      if (done) return
      done = true
      clearTimeout(timer)
      for (const server of servers) {
        server.closeAllConnections?.()
        server.close()
      }
      fn(value)
    }
    const handler = (req, res) => {
      const url = new URL(req.url ?? '/', REDIRECT_URI)
      if (url.pathname !== '/callback') {
        res.writeHead(404).end()
        return
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' })
      res.end('<!doctype html><title>Arbora City</title><p>Signed in. You can close this tab.</p>')
      finish(resolve, url.searchParams)
    }
    const timer = setTimeout(() => finish(reject, new Error('no sign-in within 5 minutes')), LOGIN_WAIT_MS)
    for (const host of ['127.0.0.1', '::1']) {
      const server = createServer(handler)
      server.on('error', (err) => {
        if (host === '127.0.0.1') finish(reject, err)
      })
      server.listen(CALLBACK_PORT, host)
      servers.push(server)
    }
  })
}

/** The authorization code flow with PKCE (S256, a 64-byte verifier). */
async function login(meta) {
  const verifier = randomBytes(48).toString('base64url')
  const challenge = createHash('sha256').update(verifier).digest('base64url')
  const state = randomBytes(16).toString('base64url')
  const callback = awaitCallback()
  const authorize = new URL(meta.authorization_endpoint)
  authorize.search = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: REDIRECT_URI,
    scope: SCOPE,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  }).toString()
  process.stderr.write(`Sign in at: ${authorize.href}\n`)
  if (flags['no-open'] !== true) openInBrowser(authorize.href)
  let params
  try {
    params = await callback
  } catch (err) {
    refuse(5, 'LOGIN_FAILED', err instanceof Error ? err.message : String(err))
  }
  if (params.get('state') !== state) refuse(5, 'LOGIN_STATE_MISMATCH', 'the callback state does not match the request')
  const code = params.get('code')
  if (!code) refuse(5, 'LOGIN_FAILED', params.get('error') ?? 'the callback carries no code')
  try {
    return await tokenRequest(meta, { grant_type: 'authorization_code', code, redirect_uri: REDIRECT_URI, code_verifier: verifier })
  } catch (err) {
    refuse(5, 'LOGIN_FAILED', err instanceof Error ? err.message : String(err))
  }
}

/** A usable access token: the stored one, a refreshed one, or a new login. */
async function ensureToken(arboraUrl) {
  const stored = readStored()
  if (stored?.access_token && Number(stored.expires_at) - nowS() > REFRESH_MARGIN_S) return stored
  let meta
  try {
    meta = await discover(arboraUrl)
  } catch (err) {
    refuse(5, 'LOGIN_FAILED', err instanceof Error ? err.message : String(err))
  }
  if (stored?.refresh_token) {
    try {
      return store(await tokenRequest(meta, { grant_type: 'refresh_token', refresh_token: stored.refresh_token }), stored)
    } catch {
      process.stderr.write('The stored session was refused; signing in again.\n')
    }
  }
  return store(await login(meta), null)
}

if (flags.logout === true) {
  if (existsSync(tokenPath)) rmSync(tokenPath)
  process.stderr.write('Signed out: the stored token is deleted.\n')
  process.exit(0)
}

const arboraUrl = process.env.ARBORA_URL
if (!arboraUrl) refuse(2, 'ARBORA_URL_REQUIRED', 'set ARBORA_URL to the live Arbora MCP URL')

let session = null
let stopping = false
async function stop() {
  if (stopping) return
  stopping = true
  try {
    await session?.close()
  } finally {
    process.exit(0)
  }
}
process.on('SIGINT', () => void stop())
process.on('SIGTERM', () => void stop())

const token = await ensureToken(arboraUrl)
session = await startDevSession({ arboraUrl, token: token.access_token })
const subject = subjectOf(token.access_token) ?? subjectOf(token.id_token)
process.stdout.write(`${JSON.stringify({ page: session.page, arboraUrl, subject })}\n`)
if (flags['no-open'] !== true) openInBrowser(session.page)
