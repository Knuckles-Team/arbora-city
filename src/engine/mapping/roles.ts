/**
 * @file roles.ts
 * @description A connector's role derives from its classes and capabilities
 * (CITY-MAPPING-R001.3). Pure: it reads the `fleet.city.classes` entry and the
 * catalog, never the connector's name.
 */
// spec: CITY-MAPPING-R001.3
import type { Catalog, RoleEntry } from './catalog'

/** One entry of `fleet.city.classes`. */
export interface ConnectorClassEntry {
  server: string
  classes: readonly string[]
  closure: readonly string[]
  capabilities: readonly string[]
  toolCount: number
}

/** The label of a connector that no role claims. */
export const UNMAPPED_LABEL = 'Unmapped: no role class'

/** The role a connector takes, or the generic lot with its label. */
export type RoleResult = { role: RoleEntry; score: number } | { role: null; score: 0; label: typeof UNMAPPED_LABEL }

/** Score every role and pick the highest; ties go to the higher priority, then the lower key. */
export function roleFor(connector: ConnectorClassEntry, catalog: Catalog): RoleResult {
  const declared = new Set(connector.capabilities)
  const closure = new Set(connector.closure)
  let best: { role: RoleEntry; score: number } | null = null
  for (const role of catalog.roles) {
    let score = 0
    for (const anchor of role.capabilityAnchors) if (declared.has(anchor)) score += 100
    const counted = new Set<string>()
    for (const anchor of role.classAnchors) {
      if (closure.has(anchor.iri) && !counted.has(anchor.iri)) {
        counted.add(anchor.iri)
        score += anchor.weight
      }
    }
    if (score === 0) continue
    if (
      !best ||
      score > best.score ||
      (score === best.score && (role.priority > best.role.priority || (role.priority === best.role.priority && role.key < best.role.key)))
    ) {
      best = { role, score }
    }
  }
  return best ?? { role: null, score: 0, label: UNMAPPED_LABEL }
}
