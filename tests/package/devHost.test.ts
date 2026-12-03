/**
 * @file devHost.test.ts
 * @description CITY-PACKAGE-R009.1: the dev host forwards allowlisted
 * operations as MCP `tools/call` and never exposes the credential.
 */
// spec: CITY-PACKAGE-R009.1
import { createServer, type IncomingHttpHeaders, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { runInNewContext } from 'node:vm'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createDevHost, type DevHost } from '../../scripts/dev-host.mjs'

const TOKEN = 'tok-3f9a1c-never-leaks'

interface Seen {
  headers: IncomingHttpHeaders
  body: { jsonrpc: string; id?: number; method: string; params?: { name?: string; arguments?: unknown } }
}

/** A stub MCP streamable-HTTP server: JSON for initialize, SSE for tools/call, silence for `fleet.status`. */
function stubMcp(seen: Seen[]): Promise<Server> {
  const server = createServer((req, res) => {
    let text = ''
    req.on('data', (c) => (text += c))
    req.on('end', () => {
      const body = JSON.parse(text) as Seen['body']
      seen.push({ headers: req.headers, body })
      if (body.method === 'initialize') {
        res.writeHead(200, { 'Content-Type': 'application/json', 'Mcp-Session-Id': 'session-1' })
        res.end(JSON.stringify({ jsonrpc: '2.0', id: body.id, result: { protocolVersion: '2025-06-18', capabilities: {}, serverInfo: { name: 'stub' } } }))
        return
      }
      if (body.method === 'notifications/initialized') {
        res.writeHead(202).end()
        return
      }
      const args = body.params?.arguments as { op: string }
      if (args.op === 'fleet.status') return // silent upstream
      if (args.op === 'fleet.packs.status') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ jsonrpc: '2.0', id: body.id, error: { code: -32000, message: 'POLICY_DENIED' } }))
        return
      }
      res.writeHead(200, { 'Content-Type': 'text/event-stream' })
      const result = { content: [{ type: 'text', text: JSON.stringify({ servers: [{ id: 'a' }] }) }] }
      res.end(`event: message\ndata: ${JSON.stringify({ jsonrpc: '2.0', id: body.id, result })}\n\n`)
    })
  })
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)))
}

describe('the dev host', () => {
  let upstream: Server | null = null
  let host: DevHost | null = null
  afterEach(async () => {
    vi.useRealTimers()
    await host?.close()
    upstream?.closeAllConnections()
    await new Promise((r) => (upstream ? upstream.close(r) : r(undefined)))
    host = null
    upstream = null
  })

  // spec: CITY-PACKAGE-R009.1
  it('allowlist_forwarding_and_no_token_leak', async () => {
    const seen: Seen[] = []
    upstream = await stubMcp(seen)
    const arboraUrl = `http://127.0.0.1:${(upstream.address() as AddressInfo).port}/mcp`
    const logs: string[] = []
    host = await createDevHost({ arboraUrl, token: TOKEN, port: 0, log: (line) => logs.push(line) })
    expect(host.url.startsWith('http://127.0.0.1:')).toBe(true)
    await expect(createDevHost({ arboraUrl, port: 0, host: '0.0.0.0' })).rejects.toMatchObject({ code: 'DEV_HOST_NOT_LOOPBACK' })

    const exposed: string[] = []
    const invoke = async (op: string): Promise<{ status: number; body: unknown }> => {
      const response = await fetch(`${host!.url}/api/city/invoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ op, params: { limit: 5 } }),
      })
      const text = await response.text()
      exposed.push(text, JSON.stringify([...response.headers]))
      return { status: response.status, body: JSON.parse(text) as unknown }
    }

    // An allowed `ask` op reaches the stub as `tools/call` of `ask` with the bearer.
    expect(await invoke('fleet.catalog.list')).toEqual({ status: 200, body: { servers: [{ id: 'a' }] } })
    expect(seen.map((s) => s.body.method)).toEqual(['initialize', 'notifications/initialized', 'tools/call'])
    const call = seen[2]
    expect(call.body.params).toEqual({ name: 'ask', arguments: { op: 'fleet.catalog.list', params: { limit: 5 } } })
    expect(call.headers.authorization).toBe(`Bearer ${TOKEN}`)
    expect(call.headers['mcp-session-id']).toBe('session-1')
    expect((seen[0].body.params as { protocolVersion?: string }).protocolVersion).toBe('2025-06-18')

    // The session is initialised once and reused.
    await invoke('events.list')
    expect(seen.filter((s) => s.body.method === 'initialize')).toHaveLength(1)

    // An unknown op answers 403 and never reaches the upstream.
    const before = seen.length
    expect(await invoke('admin.secrets.dump')).toEqual({ status: 403, body: { error: 'OPERATION_NOT_ALLOWED', op: 'admin.secrets.dump' } })
    expect(seen).toHaveLength(before)

    // An MCP error answers 502 with the refusal.
    expect(await invoke('fleet.packs.status')).toEqual({ status: 502, body: { error: 'UPSTREAM_REFUSED', refusal: 'POLICY_DENIED' } })

    // A silent upstream answers 504 after 10 s.
    const realTimeout = globalThis.setTimeout
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const silent = invoke('fleet.status')
    const reached = (): boolean => seen.some((s) => (s.body.params?.arguments as { op?: string } | undefined)?.op === 'fleet.status')
    while (!reached()) await new Promise((r) => realTimeout(r, 10))
    let settled = false
    void silent.then(() => (settled = true))
    await vi.advanceTimersByTimeAsync(9_999)
    expect(settled).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(await silent).toEqual({ status: 504, body: { error: 'UPSTREAM_TIMEOUT' } })
    vi.useRealTimers()

    // `/host.js` defines `window.arboraCityHost` with a transport that posts to the invoke route.
    const script = await fetch(`${host.url}/host.js`)
    const scriptText = await script.text()
    exposed.push(scriptText, JSON.stringify([...script.headers]))
    expect(scriptText).toContain('window.arboraCityHost')
    const posted: { url: string; init: RequestInit }[] = []
    const window: { arboraCityHost?: { kitBaseUrl: string; transport: { invoke(op: string, p: unknown): Promise<unknown> } } } = {}
    runInNewContext(scriptText, {
      window,
      fetch: (url: string, init: RequestInit) => {
        posted.push({ url, init })
        return Promise.resolve(new Response(JSON.stringify({ ok: 1 })))
      },
    })
    expect(window.arboraCityHost?.kitBaseUrl).toBe('/city-kit/')
    expect(await window.arboraCityHost?.transport.invoke('fleet.status', { a: 1 })).toEqual({ ok: 1 })
    expect(posted[0].url).toBe('/api/city/invoke')
    expect(JSON.parse(String(posted[0].init.body))).toEqual({ op: 'fleet.status', params: { a: 1 } })

    // The token appears in no response body, header or log line.
    expect(logs.length).toBeGreaterThan(0)
    for (const text of [...exposed, ...logs]) expect(text).not.toContain(TOKEN)
  })
})
