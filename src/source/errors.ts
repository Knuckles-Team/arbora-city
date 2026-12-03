/**
 * @file errors.ts
 * @description The typed refusals of the source layer.
 */

// spec: CITY-SOURCE-R011.1, CITY-SOURCE-R011.2
/** Why a scenario document or its run refused. */
export type ScenarioErrorCode = 'SCENARIO_INVALID' | 'SCENARIO_ROLE_ABSENT'

/** A refused scenario: `path` is the JSON path of the first fault (`$` for the whole run). */
export class ScenarioError extends Error {
  readonly code: ScenarioErrorCode
  readonly path: string
  readonly reason: string

  constructor(code: ScenarioErrorCode, path: string, reason: string) {
    super(`${code}: ${path}: ${reason}`)
    this.name = 'ScenarioError'
    this.code = code
    this.path = path
    this.reason = reason
  }
}
