/**
 * Vitest global setup: give the whole run one id, so `ensureBuilt` builds the
 * package once per run across every worker process instead of once per file.
 */
import { randomUUID } from 'node:crypto'

export default function setup(): void {
  process.env.CITY_TEST_RUN_ID ??= randomUUID()
}
