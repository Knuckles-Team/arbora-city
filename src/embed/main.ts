/**
 * @file main.ts
 * @description The embed page entry. With no injected host, or with
 * `?mode=demo`, it mounts the labelled demo city. When hosted by an Arbora
 * instance, `?mode=sandbox` (default in dev) connects via SandboxTransport.
 * A production host can inject its own transport to drive the city.
 */
import { mountCity } from '../engine/index'
import { createDemoSource, createArboraSource } from '../source/index'
import { SandboxTransport } from './sandbox'

async function main(): Promise<void> {
  const container = document.getElementById('city')
  if (!container) throw new Error('the embed page has no #city element')
  const params = new URLSearchParams(window.location.search)
  const mode = params.get('mode')

  // Choose the source based on the mode parameter:
  // - `demo` or absent → static fleet snapshot (no writes, no network)
  // - `sandbox` (default) → connect to Arbora over local WebSocket
  // - host-provided transport → use injected source
  if (mode === 'demo' || !mode) {
    mountCity(container, {
      source: createDemoSource(),
      kitBaseUrl: new URL('./city-kit', window.location.href).pathname,
    })
  } else {
    // Sandbox: live Arbora MCP connection.
    const transport = new SandboxTransport()
    mountCity(container, {
      source: createArboraSource(transport),
      kitBaseUrl: new URL('./city-kit', window.location.href).pathname,
    })
  }
}

void main()
