/**
 * @file errors.ts
 * @description The typed refusals of the embed page (CITY-PACKAGE-R004.2,
 * CITY-PACKAGE-R004.3). The page shows a banner for each and mounts no city.
 */

// spec: CITY-PACKAGE-R004.2
/** Why the embed page refused its query or its scenario. */
export type EmbedQueryErrorCode = 'BAD_QUERY' | 'DEMO_ONLY_PARAM' | 'HOST_MISSING' | 'SCENARIO_NOT_FOUND'

/** A refused page query: `param` names the parameter at fault. */
export class EmbedQueryError extends Error {
  readonly code: EmbedQueryErrorCode
  readonly param: string
  readonly reason: string

  constructor(code: EmbedQueryErrorCode, param: string, reason: string) {
    super(`${code}: ${param}: ${reason}`)
    this.name = 'EmbedQueryError'
    this.code = code
    this.param = param
    this.reason = reason
  }
}
