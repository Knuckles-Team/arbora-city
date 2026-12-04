// spec: CITY-CONTROL-R005.2

/**
 * Voice commands: a phrase table maps speech to player commands
 * (CITY-CONTROL-R005.2).
 *
 * `voiceCommands` is a table of `{ id, patterns, command }`: one id per
 * phrase, a list of patterns (one phrase, lowercased and split into tokens)
 * that map to one player command. `matchPhrase(text)` lowercases and splits
 * the text, then matches a pattern when the token overlap is at least 0.8 —
 * the fraction of the pattern's tokens present in the text. Otherwise it
 * returns NO_MATCH.
 *
 * Built-in phrases ship with the table; a person may add up to 32 custom
 * phrases with unique ids. A duplicate id refuses DUPLICATE_PHRASE.
 */

/** One phrase in the table. */
export interface VoiceCommandPhrase {
  /** Unique id, e.g. 'follow'. */
  id: string
  /** The patterns that map to the command (one pattern per phrase). */
  patterns: string[]
  /** The player command the matched pattern runs, e.g. 'follow'. */
  command: string
}

/** The built-in phrases. */
export const DEFAULT_PHRASES: readonly VoiceCommandPhrase[] = [
  { id: 'follow', patterns: ['follow me'], command: 'follow' },
  { id: 'wait', patterns: ['wait here'], command: 'wait' },
]

/** The token overlap a pattern must clear to match: 0.8. */
export const OVERLAP_THRESHOLD = 0.8

/** The most custom phrases a person may add. */
export const MAX_CUSTOM_PHRASES = 32

/** The id of a phrase refused for a reason we name. */
export type PhraseRefusal =
  | { code: 'DUPLICATE_PHRASE'; message: string }
  | { code: 'PHRASE_LIMIT'; message: string }

/** The built-in + custom phrases. */
const customPhrases: VoiceCommandPhrase[] = []

function tokenize(text: string): string[] {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
}

function overlap(textTokens: string[], patternTokens: string[]): number {
  const text = new Set(textTokens)
  const pattern = new Set(patternTokens)
  let shared = 0
  for (const token of pattern) if (text.has(token)) shared++
  return pattern.size === 0 ? 0 : shared / pattern.size
}

/** The words `NO_MATCH` is compared against. */
export const NO_MATCH = 'NO_MATCH'

/**
 * Match a spoken text against the table (built-ins plus the person's custom
 * phrases). Returns the matched command, or NO_MATCH.
 */
export function matchPhrase(text: string): string {
  const textTokens = tokenize(text)
  if (textTokens.length === 0) return NO_MATCH
  for (const phrase of [...DEFAULT_PHRASES, ...customPhrases]) {
    for (const pattern of phrase.patterns) {
      const patternTokens = tokenize(pattern)
      if (patternTokens.length === 0) continue
      if (overlap(textTokens, patternTokens) >= OVERLAP_THRESHOLD) return phrase.command
    }
  }
  return NO_MATCH
}

/**
 * Add one custom phrase. Refuses DUPLICATE_PHRASE when the id is already in
 * the table, and PHRASE_LIMIT when 32 custom phrases are already added.
 */
export function addPhrase(phrase: VoiceCommandPhrase): { ok: true } | { ok: false; refusal: PhraseRefusal } {
  const id = phrase.id?.trim()
  if (!id) return { ok: false, refusal: { code: 'DUPLICATE_PHRASE', message: 'a phrase id is required' } }
  const exists = [...DEFAULT_PHRASES, ...customPhrases].some((p) => p.id === id)
  if (exists) {
    return { ok: false, refusal: { code: 'DUPLICATE_PHRASE', message: `phrase ${id} already exists` } }
  }
  if (customPhrases.length >= MAX_CUSTOM_PHRASES) {
    return {
      ok: false,
      refusal: { code: 'PHRASE_LIMIT', message: `at most ${MAX_CUSTOM_PHRASES} custom phrases (added ${customPhrases.length})` },
    }
  }
  if (!Array.isArray(phrase.patterns) || phrase.patterns.length === 0) {
    return { ok: false, refusal: { code: 'DUPLICATE_PHRASE', message: 'a phrase needs at least one pattern' } }
  }
  if (!phrase.command?.trim()) {
    return { ok: false, refusal: { code: 'DUPLICATE_PHRASE', message: 'a phrase needs a command' } }
  }
  customPhrases.push({ id, patterns: [...phrase.patterns], command: phrase.command })
  return { ok: true }
}

/** Drop all custom phrases and restore the default table (tests, reset). */
export function resetPhrases(): void {
  customPhrases.length = 0
}

/** The current table, built-ins first then custom, in insertion order. */
export function allPhrases(): readonly VoiceCommandPhrase[] {
  return [...DEFAULT_PHRASES, ...customPhrases]
}
