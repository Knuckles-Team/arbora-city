/**
 * @file doctor.test.ts
 * @description CITY-PACKAGE-R014.3: `pnpm run doctor` checks Node and pnpm against `package.json`.
 * CITY-PACKAGE-R014.4: the frame report names its host and starts from one fixed camera.
 */
// spec: CITY-PACKAGE-R014.3
// spec: CITY-PACKAGE-R014.4
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkNode, checkPnpm } from '../../scripts/doctor.mjs'
import { hostRecord } from '../../scripts/host-record.mjs'

const ROOT = join(__dirname, '..', '..')
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as { engines: { node: string }; packageManager: string; scripts: Record<string, string> }

describe('doctor', () => {
  // spec: CITY-PACKAGE-R014.3
  it('versions_browser_and_host_record', () => {
    expect(pkg.scripts.doctor).toBe('node scripts/doctor.mjs')
    expect(checkNode('22.0.0', pkg.engines.node).ok).toBe(true)
    expect(checkNode('21.9.0', pkg.engines.node).ok).toBe(false)
    expect(checkPnpm('10.29.3\n', 'pnpm@10.29.3').ok).toBe(true)
    expect(checkPnpm('9.0.0', 'pnpm@10.29.3')).toEqual({ ok: false, detail: 'pnpm 9.0.0 (needs 10.29.3)' })
    expect(checkNode(process.versions.node, pkg.engines.node).ok).toBe(true)
  })
})

describe('frame report', () => {
  // spec: CITY-PACKAGE-R014.4
  it('frame_report_carries_host_and_fixed_camera', () => {
    const host = hostRecord('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))')
    expect(host.software).toBe(true)
    expect(hostRecord('NVIDIA GeForce RTX 4090').software).toBe(false)
    expect(Object.keys(hostRecord()).sort()).toEqual(['arch', 'cpuCount', 'cpuModel', 'load1', 'memoryGiB', 'node', 'platform', 'renderer', 'software'])
    const cameras = JSON.parse(readFileSync(join(ROOT, 'e2e/cameras.json'), 'utf8')) as { name: string }[]
    const script = readFileSync(join(ROOT, 'scripts/perf-frame.mjs'), 'utf8')
    const fallback = /camera: \{ type: 'string', default: '([a-z-]+)' \}/.exec(script)?.[1]
    expect(cameras.map((c) => c.name)).toContain(fallback)
    expect(script).toContain('host: hostRecord(')
    expect(script).toContain('placeCamera')
  })
})
