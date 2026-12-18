/**
 * @file anchors.test.ts
 * @description CITY-MAPPING-R001.5: every class anchor of the mapping catalog
 * names a class of the medulla core catalog. The class list is never copied
 * into this repository: the test reads it from the core catalog file, found
 * through the environment or the installed scion-sdk.
 */
// spec: CITY-MAPPING-R001.5
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/** The eleven anchors the medulla 3.3.6 core catalog moved or retired. */
const OLD_ANCHORS = [
  'core#CoolingUnit',
  'core#StorageArray',
  'core#DNSService',
  'core#DnsRecord',
  'core#DnsZone',
  'core#ReverseProxy',
  'core#Tunnel',
  'core#VPNTunnel',
  'core#Host',
  'core#InfrastructureHost',
  'core#PowerDistribution',
] as const

/** The IRI base every anchor of the mapping catalog carries. */
const BASE = 'https://knuckles-team.github.io/ontology/'

/** How to give the test the core catalog when neither route reaches one. */
const CORE_CATALOG_GUIDE =
  'CORE_CATALOG_MISSING: this test reads the medulla core catalog JSON, the file whose "classes" list holds the engine class IRIs. Set CITY_CORE_CATALOG to that file\'s path, or leave CITY_CORE_CATALOG unset and install scion-sdk 0.18 so that "uv run --no-project --with \'scion-sdk>=0.18.0\' python -c \'import scion_sdk.ontology.core_catalog as c, pathlib; print(pathlib.Path(c.__file__).with_name(\'core_catalog.json\'))\'" prints its path.'

/** The `classes` list of the core catalog: the environment variable first, then the installed scion-sdk. */
function coreCatalogClasses(): string[] {
  const fromEnv = process.env.CITY_CORE_CATALOG
  let candidate: string
  if (fromEnv) {
    candidate = fromEnv
  } else {
    try {
      candidate = execFileSync(
        'uv',
        [
          'run',
          '--no-project',
          '--with',
          'scion-sdk>=0.18.0',
          'python',
          '-c',
          "import scion_sdk.ontology.core_catalog as c, pathlib; print(pathlib.Path(c.__file__).with_name('core_catalog.json'))",
        ],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
      ).trim()
    } catch {
      throw new Error(CORE_CATALOG_GUIDE)
    }
  }
  try {
    const parsed: unknown = JSON.parse(readFileSync(candidate, 'utf8'))
    if (parsed !== null && typeof parsed === 'object' && Array.isArray((parsed as { classes?: unknown }).classes)) {
      return (parsed as { classes: string[] }).classes
    }
  } catch {
    // The candidate does not read: neither route reached a catalog.
  }
  throw new Error(CORE_CATALOG_GUIDE)
}

/** The IRIs that appear more than once in one list. */
const repeats = (iris: string[]): string[] => iris.filter((iri, i) => iris.indexOf(iri) !== i)

describe('the class anchors of the mapping catalog', () => {
  // spec: CITY-MAPPING-R001.5
  it('every_class_anchor_names_a_core_catalog_class', () => {
    const text = readFileSync(join(__dirname, '..', '..', '..', 'src', 'engine', 'mapping', 'catalog.json'), 'utf8')
    const catalog = JSON.parse(text) as {
      roles: { key: string; classAnchors: { iri: string }[]; capabilityAnchors: string[] }[]
    }
    const classes = new Set(coreCatalogClasses())

    const missing = catalog.roles.flatMap((role) =>
      role.classAnchors.filter((anchor) => !classes.has(anchor.iri)).map((anchor) => `${role.key}: ${anchor.iri}`),
    )
    expect(missing, 'class anchors the core catalog does not hold').toEqual([])

    const stale = OLD_ANCHORS.filter((name) => new RegExp(`${BASE}${name}(?![A-Za-z0-9_-])`).test(text))
    expect(stale, 'old anchors that remain anywhere in the catalog').toEqual([])

    for (const role of catalog.roles) {
      const classIris = role.classAnchors.map((anchor) => anchor.iri)
      expect([...repeats(classIris), ...repeats(role.capabilityAnchors)], `role ${role.key} lists the same IRI twice`).toEqual([])
    }
  })
})
