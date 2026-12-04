/**
 * @file scenarioRoles.ts
 * @description The server each role subject of a scenario resolves to (CITY-SOURCE-R011.2). The demo source calls it to
 * refuse a scenario no demo connector can play; the scenario player, which runs in the simulation worker, calls it at
 * `Start`. A role subject resolves to the connector with the lexically lowest server id whose derived role matches.
 */
// spec: CITY-SOURCE-R011.2
import { loadCatalog, type Catalog } from '../engine/mapping/catalog'
import { roleFor, type ConnectorClassEntry } from '../engine/mapping/roles'
import { ScenarioError } from './errors'
import type { Scenario } from './scenario'

/** Resolve every role subject of `scenario`; an absent role refuses `SCENARIO_ROLE_ABSENT` naming the JSON path. */
export function resolveScenarioRoles(
  scenario: Scenario,
  classes: readonly ConnectorClassEntry[],
  catalog: Catalog = loadCatalog(),
): Map<string, string> {
  const servers = new Map<string, string>()
  const byRole = new Map<string, string>()
  for (const entry of [...classes].sort((a, b) => (a.server < b.server ? -1 : a.server > b.server ? 1 : 0))) {
    const result = roleFor(entry, catalog)
    if (result.role && !byRole.has(result.role.key)) byRole.set(result.role.key, entry.server)
  }
  scenario.steps.forEach((step, i) => {
    const role = 'subject' in step.entry && step.entry.subject ? step.entry.subject.role : null
    if (role === null) return
    const server = byRole.get(role)
    if (!server) throw new ScenarioError('SCENARIO_ROLE_ABSENT', `$.steps[${i}].entry.subject.role`, `no connector of the fleet serves the role ${role}`)
    servers.set(role, server)
  })
  return servers
}
