// spec: CITY-CONTROL-R004.5
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { describeActions } from '../../../src/engine/control/descriptors'
import { VERB_ARGS, verbNames } from '../../../src/engine/control/playerCommands'

type Schema = Record<string, unknown>

/** Every string, array and number node of a JSON schema is bounded. */
function unbounded(node: unknown, path: string, out: string[]): void {
  if (Array.isArray(node)) {
    node.forEach((n, i) => unbounded(n, `${path}[${i}]`, out))
    return
  }
  if (typeof node !== 'object' || node === null) return
  const s = node as Schema
  if (s.type === 'string' && s.const === undefined && s.enum === undefined) {
    if (typeof s.maxLength !== 'number' || s.maxLength > 256) out.push(`${path}: string without maxLength <= 256`)
  }
  if (s.type === 'array' && (typeof s.maxItems !== 'number' || s.maxItems > 64)) out.push(`${path}: array without maxItems <= 64`)
  if (s.type === 'object' && s.additionalProperties !== false) out.push(`${path}: open object`)
  for (const [k, v] of Object.entries(s)) unbounded(v, `${path}.${k}`, out)
}

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    return statSync(p).isDirectory() ? files(p) : /\.(ts|js|mjs)$/.test(name) ? [p] : []
  })
}

describe('action descriptors', () => {
  // spec: CITY-CONTROL-R004.5
  it('descriptors_are_bounded_and_no_server_code', () => {
    const list = describeActions()
    // The list holds every verb, observe and inputBatch.
    expect(list.map((d) => d.name)).toEqual([...verbNames(), 'observe', 'inputBatch'])
    expect(verbNames()).toHaveLength(Object.values(VERB_ARGS).reduce((n, f) => n + Object.keys(f).length, 0))
    for (const d of list) {
      expect(d.family).toMatch(/\S/)
      expect(d.constraints).toMatch(/\S/)
      const problems: string[] = []
      unbounded(d.inputSchema, d.name, problems)
      expect(problems).toEqual([])
    }
    // Numbers are finite: the schema refuses Infinity and NaN.
    expect(VERB_ARGS.world.focus.safeParse({ x: Infinity, z: 0 }).success).toBe(false)
    expect(VERB_ARGS.world.focus.safeParse({ x: Number.NaN, z: 0 }).success).toBe(false)

    // No listening socket, server import or frame parser anywhere in the engine.
    const forbidden = [
      /new\s+WebSocket(Server)?\s*\(/,
      /\bcreateServer\s*\(/,
      /\.listen\s*\(/,
      /from\s+['"](node:)?(http|https|http2|net|dgram|tls|ws)['"]/,
      /['"]jsonrpc['"]\s*:/,
      /\bRTCPeerConnection\b/,
      /\bnew\s+EventSource\s*\(/,
    ]
    const hits: string[] = []
    for (const file of files(resolve(process.cwd(), 'src/engine'))) {
      const code = readFileSync(file, 'utf8')
      for (const re of forbidden) if (re.test(code)) hits.push(`${file}: ${re}`)
    }
    expect(hits).toEqual([])
  })
})
