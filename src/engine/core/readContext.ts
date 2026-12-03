/**
 * @file readContext.ts
 * @description The bounded read context of the handle snapshot
 * (CITY-PACKAGE-R011): the characters, the buildings and the recent events a
 * host tool reads through `CityHandle.getState`, each list capped.
 */
// spec: CITY-PACKAGE-R011
import type { CityEvent } from './events'
import type { Building } from './sim'

export const CONTEXT_MAX_CHARACTERS = 50
export const CONTEXT_MAX_BUILDINGS = 200
export const CONTEXT_MAX_EVENTS = 20
export const CONTEXT_DETAIL_MAX = 500

export interface ContextCharacter {
  id: string
  kind: 'ai' | 'npc'
  role: string
  state: string
  /** Context fill, an integer from 0 to 100. */
  context: number
}

export interface ContextBuilding {
  id: string
  name: string
  category: 'core' | 'connector'
  online: boolean
  packStatus: string
  toolCount: number
}

export interface ContextEvent {
  type: string
  detail: string
  provenance: CityEvent['provenance']
}

export interface ReadContext {
  characters: ContextCharacter[]
  buildings: ContextBuilding[]
  recentEvents: ContextEvent[]
}

/** The fields of a simulated character the context reads. */
export interface ContextCharacterSource {
  id: string
  kind: 'ai' | 'npc'
  role: string
  state: string
  context: number
}

/** Build the capped read context from the world and the recent events (oldest first). */
export function readContext(
  characters: readonly ContextCharacterSource[],
  buildings: Readonly<Record<string, Building>>,
  recent: readonly CityEvent[],
): ReadContext {
  return {
    characters: characters.slice(0, CONTEXT_MAX_CHARACTERS).map((c) => ({
      id: c.id,
      kind: c.kind,
      role: c.role,
      state: c.state,
      context: Math.min(100, Math.max(0, Math.round(c.context))),
    })),
    buildings: Object.values(buildings)
      .slice(0, CONTEXT_MAX_BUILDINGS)
      .map((b) => ({
        id: b.id,
        name: b.name,
        category: b.category,
        online: b.online,
        packStatus: b.packStatus,
        toolCount: b.toolCount,
      })),
    recentEvents: recent.slice(-CONTEXT_MAX_EVENTS).map((e) => ({
      type: e.type,
      detail: (e.detail ?? '').slice(0, CONTEXT_DETAIL_MAX),
      provenance: e.provenance,
    })),
  }
}
