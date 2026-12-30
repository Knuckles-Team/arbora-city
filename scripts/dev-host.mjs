/**
 * The local dev host (CITY-PACKAGE-R009.1). A Node `node:http` server on
 * loopback that serves `/host.js` and forwards allowlisted city operations to
 * an Arbora MCP endpoint over streamable HTTP. Any credential stays here: no
 * response body, header or log line carries the token. Node built-ins only.
 *
 * `startDevSession` is the shared launch step of `dev-sandbox.mjs` and
 * `dev-live.mjs`: the dev host, then the dev server of CITY-PACKAGE-R004.1.
 */
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertLoopback } from './dev-guard.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// spec: CITY-PACKAGE-R009.1
export const DEV_HOST_PORT = 5174
export const UPSTREAM_TIMEOUT_MS = 10_000
export const MCP_PROTOCOL_VERSION = '2025-06-18'
const MAX_BODY_BYTES = 1024 * 1024
const INTENT_VERBS = new Set(['ask', 'write', 'act', 'manage'])

/** The allowlist: op id -> intent verb, from `src/source/operations.json`. */
export function loadOperations(path = resolve(ROOT, 'src/source/operations.json')) {
  /** @type {{ op: string, verb: string }[]} */
  const rows = JSON.parse(readFileSync(path, 'utf8'))
  return new Map(rows.filter((row) => INTENT_VERBS.has(row.verb)).map((row) => [row.op, row.verb]))
}

/** The page script: `window.arboraCityHost` with a transport that posts to the invoke route. */
export const HOST_SCRIPT = `/* arbora-city dev host (CITY-PACKAGE-R009.1) */
(() => {
  const codeFor = (status) => (status === 504 ? 'TIMEOUT' : status === 403 || status === 502 ? 'REFUSED' : 'UNAVAILABLE')
  const transport = {
    async invoke(op, params) {
      const response = await fetch('/api/city/invoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ op, params: params ?? {} }),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) {
        const error = new Error(op + ' failed: ' + ((body && body.error) || response.status))
        error.name = 'TransportError'
        error.code = codeFor(response.status)
        error.refusal = body ? body.refusal || body.error : undefined
        throw error
      }
      return body
    },
  }
  window.arboraCityHost = { transport, kitBaseUrl: '/city-kit/' }
})()
`

class UpstreamError extends Error {
  /** @param {'UPSTREAM_REFUSED' | 'UPSTREAM_TIMEOUT'} code @param {string} [refusal] */
  constructor(code, refusal) {
    super(code)
    this.code = code
    this.refusal = refusal
  }
}

/** The JSON-RPC messages of one streamable-HTTP response: a JSON body or an SSE stream. */
async function readMessages(response) {
  const type = response.headers.get('content-type') ?? ''
  const text = await response.text()
  if (!text.trim()) return []
  if (type.includes('text/event-stream')) {
    const messages = []
    for (const event of text.split(/\r?\n\r?\n/)) {
      const data = event
        .split(/\r?\n/)
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).replace(/^ /, ''))
        .join('\n')
      if (data) messages.push(JSON.parse(data))
    }
    return messages
  }
  const body = JSON.parse(text)
  return Array.isArray(body) ? body : [body]
}

/** The JSON value of a `tools/call` result: structured content, else the text parsed as JSON, else the text. */
function resultValue(result) {
  if (result && result.structuredContent !== undefined) return result.structuredContent
  const texts = (result?.content ?? []).filter((c) => c.type === 'text').map((c) => c.text)
  if (texts.length === 0) return result ?? null
  const joined = texts.join('')
  try {
    return JSON.parse(joined)
  } catch {
    return joined
  }
}

/** A minimal MCP streamable-HTTP client: one initialised session, reused; `tools/call` only. */
export function createMcpClient({ url, token = null, fetchImpl = fetch }) {
  let nextId = 1
  /** @type {string | null} */
  let sessionId = null
  /** @type {Promise<void> | null} */
  let ready = null

  const headers = () => {
    /** @type {Record<string, string>} */
    const h = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }
    if (token) h.Authorization = `Bearer ${token}`
    if (sessionId) h['Mcp-Session-Id'] = sessionId
    if (ready) h['MCP-Protocol-Version'] = MCP_PROTOCOL_VERSION
    return h
  }

  const post = (message, signal) => fetchImpl(url, { method: 'POST', headers: headers(), body: JSON.stringify(message), signal })

  async function request(method, params, signal) {
    const id = nextId++
    const response = await post({ jsonrpc: '2.0', id, method, params }, signal)
    if (response.status === 404 && sessionId) {
      sessionId = null
      ready = null
      throw new UpstreamError('UPSTREAM_REFUSED', 'SESSION_EXPIRED')
    }
    if (!response.ok) throw new UpstreamError('UPSTREAM_REFUSED', `HTTP ${response.status}`)
    const session = response.headers.get('mcp-session-id')
    if (session) sessionId = session
    const reply = (await readMessages(response)).find((m) => m && m.id === id)
    if (!reply) throw new UpstreamError('UPSTREAM_REFUSED', 'NO_REPLY')
    if (reply.error) throw new UpstreamError('UPSTREAM_REFUSED', String(reply.error.message ?? reply.error.code))
    return reply.result
  }

  async function initialize(signal) {
    await request(
      'initialize',
      { protocolVersion: MCP_PROTOCOL_VERSION, capabilities: {}, clientInfo: { name: 'arbora-city-dev-host', version: '1' } },
      signal,
    )
    const note = await fetchImpl(url, {
      method: 'POST',
      headers: { ...headers(), 'MCP-Protocol-Version': MCP_PROTOCOL_VERSION },
      body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
      signal,
    })
    await note.text()
  }

  return {
    /** Call one intent tool and return the JSON value of its result. */
    async callTool(name, args, signal) {
      if (!ready) {
        ready = initialize(signal)
        ready.catch(() => {
          ready = null
        })
      }
      await ready
      const result = await request('tools/call', { name, arguments: args }, signal)
      if (result?.isError) throw new UpstreamError('UPSTREAM_REFUSED', String(resultValue(result)?.refusal ?? resultValue(result)))
      return resultValue(result)
    },
    get sessionId() {
      return sessionId
    },
  }
}

const send = (res, status, body, type = 'application/json') => {
  const text = type === 'application/json' ? JSON.stringify(body) : body
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' })
  res.end(text)
}

const readBody = (req) =>
  new Promise((resolveBody, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        reject(new Error('body too large'))
        req.destroy()
      } else chunks.push(chunk)
    })
    req.on('end', () => resolveBody(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })

/**
 * Start the dev host. Resolves once it listens.
 * @param {{ arboraUrl: string, token?: string | null, port?: number, host?: string,
 *   log?: (line: string) => void, fetchImpl?: typeof fetch }} options
 */
export async function createDevHost({ arboraUrl, token = null, port = DEV_HOST_PORT, host = '127.0.0.1', log, fetchImpl = fetch }) {
  assertLoopback(host)
  const write = log ?? ((line) => process.stderr.write(`${line}\n`))
  const operations = loadOperations()
  const client = createMcpClient({ url: arboraUrl, token, fetchImpl })

  async function invoke(req, res) {
    let op
    let params
    try {
      const body = JSON.parse(await readBody(req))
      op = body?.op
      params = body?.params ?? {}
    } catch {
      send(res, 400, { error: 'BAD_REQUEST' })
      return
    }
    const verb = typeof op === 'string' ? operations.get(op) : undefined
    if (!verb) {
      write(`dev-host: refused ${String(op)} (not allowlisted)`)
      send(res, 403, { error: 'OPERATION_NOT_ALLOWED', op: typeof op === 'string' ? op : null })
      return
    }
    const abort = new AbortController()
    let timer
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        abort.abort()
        reject(new UpstreamError('UPSTREAM_TIMEOUT'))
      }, UPSTREAM_TIMEOUT_MS)
    })
    try {
      const value = await Promise.race([client.callTool(verb, { op, params }, abort.signal), timeout])
      write(`dev-host: ${verb} ${op} -> 200`)
      send(res, 200, value ?? null)
    } catch (err) {
      if (err instanceof UpstreamError && err.code === 'UPSTREAM_TIMEOUT') {
        write(`dev-host: ${verb} ${op} -> 504`)
        send(res, 504, { error: 'UPSTREAM_TIMEOUT' })
      } else {
        const refusal = err instanceof UpstreamError ? err.refusal : 'UNREACHABLE'
        write(`dev-host: ${verb} ${op} -> 502 ${refusal}`)
        send(res, 502, { error: 'UPSTREAM_REFUSED', refusal })
      }
    } finally {
      clearTimeout(timer)
    }
  }

  const server = createServer((req, res) => {
    const path = (req.url ?? '/').split('?')[0]
    if (req.method === 'GET' && path === '/host.js') {
      send(res, 200, HOST_SCRIPT, 'text/javascript; charset=utf-8')
      return
    }
    if (req.method === 'POST' && path === '/api/city/invoke') {
      invoke(req, res).catch(() => send(res, 500, { error: 'INTERNAL' }))
      return
    }
    send(res, 404, { error: 'NOT_FOUND' })
  })
  await new Promise((resolveListen, reject) => {
    server.once('error', reject)
    server.listen(port, host, resolveListen)
  })
  const address = server.address()
  const boundPort = typeof address === 'object' && address ? address.port : port
  return {
    url: `http://${host.includes(':') ? `[${host}]` : host}:${boundPort}`,
    port: boundPort,
    close: () =>
      new Promise((resolveClose) => {
        server.closeAllConnections?.()
        server.close(() => resolveClose(undefined))
      }),
  }
}

/** Open `url` in the default browser; a failure is not fatal. */
export function openInBrowser(url) {
  const command = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open'
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url]
  try {
    const child = spawn(command, args, { stdio: 'ignore', detached: true })
    child.on('error', () => undefined)
    child.unref()
  } catch {
    // No browser opener: the printed page URL is enough.
  }
}

/**
 * The shared launch: the dev host, then the dev server with `CITY_DEV_HOST`
 * set. `CITY_DEV_HOST_PORT` and `CITY_DEV_PORT` override the two ports.
 * @param {{ arboraUrl: string, token: string | null, query?: Record<string, string> }} options
 */
export async function startDevSession({ arboraUrl, token, query = {} }) {
  const hostPort = process.env.CITY_DEV_HOST_PORT === undefined ? DEV_HOST_PORT : Number(process.env.CITY_DEV_HOST_PORT)
  const devHost = await createDevHost({ arboraUrl, token, port: hostPort })
  process.env.CITY_DEV_HOST = devHost.url
  const { createServer: createViteServer } = await import('vite')
  const devPort = process.env.CITY_DEV_PORT === undefined ? undefined : Number(process.env.CITY_DEV_PORT)
  const SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP']
  const kept = new Map(SIGNALS.map((signal) => [signal, new Set(process.listeners(signal))]))
  const vite = await createViteServer({
    configFile: resolve(ROOT, 'vite.dev.config.ts'),
    logLevel: 'warn',
    server: devPort === undefined ? {} : { port: devPort, strictPort: devPort !== 0 },
  })
  await vite.listen()
  // The launcher owns shutdown: it stops the dev server, the dev host and the
  // upstream in order, so the signal handlers the dev server added are removed.
  for (const signal of SIGNALS) {
    for (const listener of process.listeners(signal)) if (!kept.get(signal).has(listener)) process.off(signal, listener)
  }
  const address = vite.httpServer?.address()
  const vitePort = typeof address === 'object' && address ? address.port : 5173
  // Every mount names its world seed (CITY-PACKAGE-R004.2); the dev launchers
  // name the fixture seed until the host contract carries a world identity.
  const search = new URLSearchParams({ source: 'host', seed: '42', ...query }).toString()
  return {
    page: `http://127.0.0.1:${vitePort}/?${search}`,
    devHost,
    async close() {
      await vite.close()
      await devHost.close()
    },
  }
}

/** Parse `--name value` and `--flag` arguments. */
export function parseFlags(argv) {
  /** @type {Record<string, string | true>} */
  const flags = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (!arg.startsWith('--')) continue
    const [name, inline] = arg.slice(2).split(/=(.*)/s, 2)
    if (inline !== undefined) flags[name] = inline
    else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) flags[name] = argv[++i]
    else flags[name] = true
  }
  return flags
}

// `node scripts/dev-host.mjs --arbora-url <url> [--port 5174] [--host 127.0.0.1]`; the token comes from ARBORA_TOKEN.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const flags = parseFlags(process.argv.slice(2))
  const host = typeof flags.host === 'string' ? flags.host : '127.0.0.1'
  try {
    assertLoopback(host)
  } catch (err) {
    process.stderr.write(`${err.message}\n`)
    process.exit(2)
  }
  const arboraUrl = typeof flags['arbora-url'] === 'string' ? flags['arbora-url'] : process.env.ARBORA_URL
  if (!arboraUrl) {
    process.stderr.write('ARBORA_URL_REQUIRED: pass --arbora-url or set ARBORA_URL\n')
    process.exit(2)
  }
  const devHost = await createDevHost({
    arboraUrl,
    token: process.env.ARBORA_TOKEN ?? null,
    host,
    port: typeof flags.port === 'string' ? Number(flags.port) : DEV_HOST_PORT,
  })
  process.stdout.write(`${JSON.stringify({ devHost: devHost.url, arboraUrl })}\n`)
}
