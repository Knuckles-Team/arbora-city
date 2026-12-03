/**
 * @file coverage.ts
 * @description The coverage manifest (CITY-MAPPING-R004.1): roles, capability
 * keys and stream kinds derived from the mapping catalog. The manifest holds
 * IRIs and keys only and names no connector. It is pure: equal catalogs give
 * byte-equal JSON.
 */
import type { Catalog } from './catalog'

/** One role of the manifest. */
export interface CoverageRole {
  key: string
  capabilityAnchors: string[]
  classAnchors: string[]
}

/** One capability of the manifest. */
export interface CoverageCapability {
  key: string
  ops: string[]
  streams: string[]
}

/** The wire shape of `dist/mapping/coverage.json`. */
export interface CoverageManifest {
  version: 1
  catalogVersion: number
  roles: CoverageRole[]
  capabilities: CoverageCapability[]
  streamKinds: string[]
}

const byKey = (a: { key: string }, b: { key: string }): number => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)
const sorted = (values: Iterable<string>): string[] => [...new Set(values)].sort()

/** Derive the coverage manifest from a catalog. */
export function buildCoverage(catalog: Catalog): CoverageManifest {
  return {
    version: 1,
    catalogVersion: catalog.version,
    roles: catalog.roles
      .map((role) => ({
        key: role.key,
        capabilityAnchors: sorted(role.capabilityAnchors),
        classAnchors: sorted(role.classAnchors.map((anchor) => anchor.iri)),
      }))
      .sort(byKey),
    capabilities: catalog.capabilities
      .map((capability) => ({
        key: capability.key,
        ops: sorted(capability.driver.ops),
        streams: sorted(capability.driver.streams),
      }))
      .sort(byKey),
    streamKinds: sorted(catalog.capabilities.flatMap((capability) => capability.driver.streams)),
  }
}
