// spec: —
// Graceful degradation: when a source fails, the city falls back through an
// ordered list of tiers instead of failing the user. Pure and allocation-light;
// wiring into the audio engine and the transport is spec work (see docs/concepts.md).

export interface FallbackTier<T> {
  name: string
  attempt: () => T
}

export interface FallbackResult<T> {
  ok: boolean
  tier: string | null
  value: T | null
  errors: string[]
}

/**
 * Try the tiers in order and return the first success. Never throws: every
 * failure is recorded and the caller gets the full picture.
 */
export function firstAvailable<T>(tiers: ReadonlyArray<FallbackTier<T>>): FallbackResult<T> {
  const errors: string[] = []
  for (const tier of tiers) {
    try {
      const value = tier.attempt()
      return { ok: true, tier: tier.name, value, errors }
    } catch (err) {
      errors.push(`${tier.name}: ${err instanceof Error ? err.message : String(err)}`)
    }
  }
  return { ok: false, tier: null, value: null, errors }
}
