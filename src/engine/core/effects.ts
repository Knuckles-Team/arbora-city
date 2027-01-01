/**
 * @file effects.ts
 * @description Source events applied to the scene (CITY-SOURCE-R011.2,
 * CITY-MAPPING-R002.10). A source event is one entry of an Arbora stream (or of
 * a demo scenario step) with its subject resolved to a connector. `applyEvent`
 * changes the scene state the digest and the renderer read; the effect state is
 * plain data so a replay reproduces it.
 */
// part of the open row CITY-SOURCE-R011.2
import { advanceForms, applyFormsEvent, emptyForms, type SceneForms } from '../forms/sceneForms'

/** One applied stream entry, as the source hands it to the engine. */
export interface SourceEvent {
  seq: number
  /** Milliseconds of simulation time since the run started. */
  at: number
  /** The simulation tick the entry applied at. */
  tick: number
  stream: string
  /** The `events.list` kind, or the stream name for the other streams. */
  kind: string
  state: string | null
  /** The connector the role subject resolved to, when the entry names one. */
  subject: { role: string; server: string } | null
  /** Attribute keys and values; the debug view shows keys only. */
  attrs: Readonly<Record<string, unknown>>
  provenance: 'demo' | 'live'
}

/** Fire sizes by alert severity (CITY-MAPPING-R002.10): `info` smoke only. */
export type FireSize = 'smoke' | 'small' | 'large'

const FIRE_BY_SEVERITY: Readonly<Record<string, FireSize>> = { info: 'smoke', warning: 'small', critical: 'large' }

/** The scene state source events drive. */
export const sceneEffects = {
  /** Subject server -> the fire burning there. */
  fires: new Map<string, FireSize>(),
  /** The city form of every other capability (CITY-MAPPING-R002.2 to R002.31). */
  forms: emptyForms() as SceneForms,
}

// spec: CITY-MAPPING-R002.10
/** Apply one source event to the scene. Unknown kinds change nothing. */
export function applyEvent(event: SourceEvent): void {
  applyFormsEvent(sceneEffects.forms, event)
  if (event.kind === 'alert' && event.subject) {
    if (event.state === 'firing') {
      const size = FIRE_BY_SEVERITY[String(event.attrs.severity ?? 'warning')] ?? 'small'
      sceneEffects.fires.set(event.subject.server, size)
    } else if (event.state === 'resolved') {
      sceneEffects.fires.delete(event.subject.server)
    }
  }
}

/** The ids, sorted, of the buildings that burn (a fire larger than smoke) among `buildingIds`. */
export function burningBuildingIds(isBuilding: (id: string) => boolean): string[] {
  const out: string[] = []
  for (const [id, size] of sceneEffects.fires) if (size !== 'smoke' && isBuilding(id)) out.push(id)
  return out.sort()
}

/** Clear every effect (a new run, a replay, a test). */
export function resetEffects(): void {
  sceneEffects.fires.clear()
  sceneEffects.forms = emptyForms()
}

/** Advance the timed forms to city tick `tick`; the city run calls it once per city tick, before the tick's source events. */
export function advanceEffects(tick: number): void {
  advanceForms(sceneEffects.forms, tick)
}

/** The plain-data form of the scene effects, for the world snapshot message and the mirror (CITY-RUNTIME-R001.1). */
export interface EffectsState {
  fires: [string, FireSize][]
  forms: SceneForms
}

/** The scene effects as plain data, fires sorted by subject. */
export function effectsState(): EffectsState {
  return { fires: [...sceneEffects.fires].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)), forms: sceneEffects.forms }
}

/** Replace the scene effects with a posted state. */
export function applyEffectsState(state: EffectsState): void {
  sceneEffects.fires.clear()
  for (const [id, size] of state.fires) sceneEffects.fires.set(id, size)
  sceneEffects.forms = state.forms
}
