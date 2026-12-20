/**
 * @file coverage.test.ts
 * @description CITY-MAPPING-R004.1: the coverage manifest derives from the catalog.
 */
// spec: CITY-MAPPING-R004.1
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadCatalog } from '../../../src/engine/mapping/catalog'
import { buildCoverage } from '../../../src/engine/mapping/coverage'
import { REPO_ROOT } from '../../support/kit'

describe('the coverage manifest', () => {
  // spec: CITY-MAPPING-R004.1
  it('manifest_lists_every_role_capability_and_stream_kind_deterministically', () => {
    const catalog = loadCatalog()
    const manifest = buildCoverage(catalog)
    expect(manifest.version).toBe(1)
    expect(manifest.catalogVersion).toBe(catalog.version)
    expect(manifest.roles).toHaveLength(35)
    expect(manifest.capabilities).toHaveLength(31)
    expect(manifest.streamKinds).toEqual([...new Set(catalog.capabilities.flatMap((c) => c.driver.streams))].sort())
    expect(manifest.streamKinds).toHaveLength(10)

    const keys = manifest.roles.map((r) => r.key)
    expect(keys).toEqual([...keys].sort())
    const capabilityKeys = manifest.capabilities.map((c) => c.key)
    expect(capabilityKeys).toEqual([...capabilityKeys].sort())

    expect(JSON.stringify(buildCoverage(loadCatalog()))).toBe(JSON.stringify(manifest))

    // No entry holds a connector name: every connector server name of the fleet
    // table is absent as a whole word, and every anchor is a full ontology IRI.
    const table = readFileSync(join(REPO_ROOT, 'specs/mapping/data-model.md'), 'utf8')
    const servers = [...table.matchAll(/^\| `([a-z0-9-]+)` \| [a-z-]+ \| [a-z-]+ \|/gm)].map((m) => m[1])
    expect(servers.length).toBeGreaterThan(70)
    const text = JSON.stringify(manifest).toLowerCase()
    for (const server of servers) {
      expect(new RegExp(`(?<![a-z0-9-])${server}(?![a-z0-9-])`).test(text), server).toBe(false)
    }
    for (const role of manifest.roles) {
      for (const iri of [...role.capabilityAnchors, ...role.classAnchors]) {
        expect(iri.startsWith('https://knuckles-team.github.io/ontology/')).toBe(true)
      }
    }
  })

  // spec: CITY-MAPPING-R004.1
  it('infrastructure_classes_anchor_in_the_infrastructure_namespace', () => {
    const anchors = new Set(buildCoverage(loadCatalog()).roles.flatMap((r) => r.classAnchors))
    const base = 'https://knuckles-team.github.io/ontology/'
    for (const name of [
      'CoolingUnit',
      'StorageArray',
      'DNSService',
      'DnsRecord',
      'DnsZone',
      'ReverseProxy',
      'Tunnel',
      'VPNTunnel',
      'PowerDistribution',
    ]) {
      expect(anchors.has(`${base}infrastructure#${name}`), name).toBe(true)
      expect(anchors.has(`${base}core#${name}`), name).toBe(false)
    }
  })
})
