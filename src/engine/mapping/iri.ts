/**
 * @file iri.ts
 * @description The one ontology IRI base of the mapping catalog (CITY-MAPPING-R001.1).
 */

/** The base every anchor IRI is built from. */
export const ONTOLOGY_BASE = 'https://knuckles-team.github.io/ontology/'

/** The full IRI of `<module>:<name>`, for example `iri('core', 'Tunnel')`. */
export function iri(module: string, name: string): string {
  return `${ONTOLOGY_BASE}${module}#${name}`
}
