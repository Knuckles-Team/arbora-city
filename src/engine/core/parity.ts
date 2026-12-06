/**
 * @file parity.ts
 * @description One system, two views (CITY-WORLD-R043, constitution R-G6).
 * Every city WebMCP tool is classified: `view` actions change only how the
 * city is seen and need no web UI twin; `work` actions change the system
 * and must match a web UI route, or name the follow-on row that closes the
 * gap. The parity tests read this table against the dispatch actions, the
 * handle methods and the handle queries (CITY-CONTROL-R006).
 */
export interface ParityEntry {
  /** The WebMCP tool name suffix (`overstory.apps.city.<action>`). */
  action: string
  kind: 'view' | 'work'
  /** The web UI route that does the same work (work actions only). */
  route?: string
  /** The row that closes a recorded gap (work actions without a route). */
  gap?: string
  /**
   * What serves it on the handle (CITY-CONTROL-R006): a `CityAction` type it
   * dispatches, a `CityHandle` method, or `query:<type>` for a handle query.
   */
  handle: string
}

// spec: CITY-CONTROL-R006
export const PARITY: readonly ParityEntry[] = [
  { action: 'get-context', kind: 'view', handle: 'getState' },
  { action: 'set-view', kind: 'view', handle: 'setView' },
  { action: 'focus', kind: 'view', handle: 'focus' },
  { action: 'overview', kind: 'view', handle: 'overview' },
  { action: 'select', kind: 'view', handle: 'setSelected' },
  { action: 'clear-selection', kind: 'view', handle: 'setSelected' },
  { action: 'start-tour', kind: 'view', handle: 'startTour' },
  { action: 'set-speed', kind: 'view', handle: 'speed' },
  { action: 'set-activity-mode', kind: 'view', handle: 'setActivity' },
  { action: 'scrub', kind: 'view', handle: 'scrub' },
  { action: 'audio', kind: 'view', handle: 'setAudio' },
  { action: 'dispatch', kind: 'work', gap: 'CITY-WORLD-R022', handle: 'dispatch' },
  { action: 'npc-dialogue', kind: 'work', gap: 'CITY-WORLD-R022', handle: 'query:npcDialogue' },
  { action: 'npc-nearby', kind: 'work', gap: 'CITY-WORLD-R022', handle: 'query:npcNearby' },
  { action: 'onboard', kind: 'work', route: '/fleet', handle: 'onboard' },
  { action: 'layout-edit', kind: 'work', gap: 'CITY-WORLD-R040', handle: 'layoutEdit' },
  { action: 'confirm-edit', kind: 'work', gap: 'CITY-WORLD-R040', handle: 'confirm' },
  { action: 'enter-building', kind: 'view', handle: 'enterBuilding' },
  { action: 'exit-interior', kind: 'view', handle: 'exitInterior' },
  { action: 'toggle-first-person', kind: 'view', handle: 'toggleFirstPerson' },
  { action: 'open-dialogue', kind: 'view', handle: 'openDialogue' },
  { action: 'send-dialogue', kind: 'work', gap: 'CITY-WORLD-R022', handle: 'sendDialogue' },
  { action: 'close-dialogue', kind: 'view', handle: 'closeDialogue' },
  { action: 'set-clock', kind: 'view', handle: 'setClock' },
  { action: 'export-bug-report', kind: 'view', handle: 'exportBugReport' },
  // spec: CITY-RUNTIME-R003.2 — the save actions run on the handle, like setClock and the bug report.
  { action: 'save', kind: 'view', handle: 'save' },
  { action: 'load', kind: 'view', handle: 'load' },
  { action: 'export-save', kind: 'view', handle: 'exportSave' },
  { action: 'import-save', kind: 'view', handle: 'importSave' },
  // spec: CITY-SOURCE-R009 — dispatchTask starts a real run; like dispatch it awaits the web UI twin.
  { action: 'dispatch-task', kind: 'work', gap: 'CITY-WORLD-R022', handle: 'dispatchTask' },
  // spec: CITY-AVATAR-R010.4 — the cinematic dispatch plays the camera machine; it changes only how the city is seen.
  { action: 'play-cinematic', kind: 'view', handle: 'playCinematic' },
]
