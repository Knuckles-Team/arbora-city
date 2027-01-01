/**
 * @file dev.test.ts
 * @description CITY-PACKAGE-R004.1: `pnpm dev` serves the embed page on
 * loopback only, with hot reload, and refuses any other bind address.
 */
// spec: CITY-PACKAGE-R004.1
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { connect, type AddressInfo } from 'node:net'
import { networkInterfaces } from 'node:os'
import { join } from 'node:path'
import { createServer, resolveConfig, type ViteDevServer } from 'vite'
import { afterEach, describe, expect, it } from 'vitest'
import { assertLoopback } from '../../scripts/dev-guard.mjs'
import { REPO_ROOT } from '../support/kit'

/** True when a TCP connection to `host:port` opens. */
const reachable = (host: string, port: number): Promise<boolean> =>
  new Promise((resolve) => {
    const socket = connect({ host, port, timeout: 1000 })
    socket.once('connect', () => {
      socket.destroy()
      resolve(true)
    })
    socket.once('error', () => resolve(false))
    socket.once('timeout', () => {
      socket.destroy()
      resolve(false)
    })
  })

describe('pnpm dev', () => {
  let server: ViteDevServer | null = null
  afterEach(async () => {
    await server?.close()
    server = null
  })

  // spec: CITY-PACKAGE-R004.1
  it('dev_server_binds_loopback_only_and_refuses_other_hosts', async () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as { scripts: Record<string, string> }
    expect(pkg.scripts.dev).toBe('vite --config vite.dev.config.ts')

    // assertLoopback refuses every non-loopback address by code.
    for (const host of ['0.0.0.0', '192.0.2.1', 'example.test']) {
      expect(() => assertLoopback(host)).toThrow(expect.objectContaining({ code: 'DEV_HOST_NOT_LOOPBACK' }))
    }
    for (const host of ['127.0.0.1', '::1', 'localhost']) expect(assertLoopback(host)).toBe(host)

    // A non-loopback --host exits 2 before any bind.
    const refused = spawnSync(join(REPO_ROOT, 'node_modules/.bin/vite'), ['--config', 'vite.dev.config.ts', '--host', '0.0.0.0'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      timeout: 60_000,
    })
    expect(refused.status).toBe(2)
    expect(refused.stderr).toContain('DEV_HOST_NOT_LOOPBACK')

    // The configured server: 127.0.0.1:5173, strict port, hot reload on the same host.
    const base = await resolveConfig({ configFile: join(REPO_ROOT, 'vite.dev.config.ts'), logLevel: 'silent' }, 'serve')
    expect(base.server).toMatchObject({ host: '127.0.0.1', port: 5173, strictPort: true, hmr: { host: '127.0.0.1' } })
    expect(base.root).toBe(join(REPO_ROOT, 'src/embed'))

    // The server, on port 0, listens on 127.0.0.1 and serves the page without a host script.
    server = await createServer({
      configFile: join(REPO_ROOT, 'vite.dev.config.ts'),
      logLevel: 'silent',
      server: { port: 0, strictPort: false },
    })
    expect(server.config.server.host).toBe('127.0.0.1')
    expect(server.config.server.strictPort).toBe(false)
    await server.listen()
    const address = server.httpServer?.address() as AddressInfo
    expect(address.address).toBe('127.0.0.1')
    const page = await (await fetch(`http://127.0.0.1:${address.port}/`)).text()
    expect(page).toContain('aria-label="Procedural world"')
    expect(page).toContain('/world.ts')
    expect(page).not.toContain('/host.js')

    // No non-loopback address of the runner reaches the server.
    const external = Object.values(networkInterfaces())
      .flat()
      .filter((nic) => nic && !nic.internal && nic.family === 'IPv4')
      .map((nic) => nic!.address)
    for (const host of external) expect(await reachable(host, address.port), host).toBe(false)

    // A touched engine file sends one hot update.
    await server.transformRequest('/world.ts')
    const engineFile = join(REPO_ROOT, 'src/engine/planet/starter-world.ts')
    await server.transformRequest(`/@fs${engineFile}`)
    const sent: unknown[] = []
    const send = server.hot.send.bind(server.hot)
    server.hot.send = ((payload: unknown) => {
      sent.push(payload)
      return (send as (p: unknown) => void)(payload)
    }) as typeof server.hot.send
    server.watcher.emit('change', engineFile)
    await expect.poll(() => sent.length, { timeout: 10_000 }).toBe(1)
    await new Promise((r) => setTimeout(r, 300))
    expect(sent).toHaveLength(1)
    expect(['full-reload', 'update']).toContain((sent[0] as { type: string }).type)
  })
})
