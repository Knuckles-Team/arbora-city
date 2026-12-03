/**
 * @file effects.ts
 * @description Source events applied to the scene (CITY-SOURCE-R011.2,
 * CITY-MAPPING-R002.10). A source event is one entry of an Arbora stream (or of
 * a demo scenario step) with its subject resolved to a connector. `applyEvent`
 * changes the scene state the digest and the renderer read; the effect state is
 * plain data so a replay reproduces it.
 */
// spec: CITY-SOURCE-R011.2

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
}

// spec: CITY-MAPPING-R002.10
/** Apply one source event to the scene. Unknown kinds change nothing. */
export function applyEvent(event: SourceEvent): void {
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
}
