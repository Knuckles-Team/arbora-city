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

// spec: CITY-SOURCE-R001.1
/**
 * A refused source call: the module that produced the data declined to answer.
 * Every method of a `CitySource` resolves or rejects with a `SourceError`
 * (CITY-SOURCE-R001.1) — the engine sees one typed refusal, never a bare
 * throw. `code` is a free-form refusal label; `op` names the operation.
 */
export class SourceError extends Error {
  readonly code: string
  readonly op?: string
  /** The up-to-5 issues a schema parse failure reported against an operation (CITY-SOURCE-R001.2). */
  readonly issues?: readonly SchemaIssue[]

  constructor(code: string, message: string, op?: string, issues?: readonly SchemaIssue[]) {
    super(message)
    this.name = 'SourceError'
    this.code = code
    this.op = op
    this.issues = issues
  }
}

/** One issue a zod schema reported, as the source surfaces it. */
export interface SchemaIssue {
  /** The JSON path of the fault, such as `$.events[1].kind`. */
  path: string
  /** The schema's message for the fault. */
  message: string
}
