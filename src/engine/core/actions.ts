/**
 * @file actions.ts
 * @description `CityAction`: every void method of the `CityActions` seam as a
 * tagged object, so a host drives the city through one `dispatch` call
 * (CITY-PACKAGE-R001.4). The two query methods, `npcDialogue` and `npcNearby`,
 * return values: a host reaches them through `CityHandle.query`
 * (CITY-PACKAGE-R012).
 */
import type { ActivityMode } from './sim'
import type { LayoutEdit } from './layoutEdit'
import type { CityActions, SelectionHit } from './types'
// spec: CITY-AVATAR-R010.4
import type { CinematicPath } from '../avatar/cameras/cinematic'

export type CityAction =
  | { type: 'dispatch' }
  | { type: 'onboard'; connectorId: string }
  | { type: 'focus'; x: number; z: number }
  | { type: 'overview' }
  | { type: 'setSelected'; hit: SelectionHit | null }
  | { type: 'speed'; value: number }
  | { type: 'setActivity'; mode: ActivityMode }
  | { type: 'setView'; view: '3d' | '2d' }
  | { type: 'scrub'; offsetS: number }
  | { type: 'setAudio'; on: boolean }
  | { type: 'enterBuilding'; buildingId: string }
  | { type: 'exitInterior' }
  | { type: 'startTour' }
  | { type: 'layoutEdit'; edit: LayoutEdit }
  | { type: 'toggleFirstPerson' }
  | { type: 'openDialogue'; npcId: string }
  | { type: 'sendDialogue'; npcId: string; message: string }
  | { type: 'closeDialogue' }
  | { type: 'confirm'; planRef: string }
  // spec: CITY-PACKAGE-R004.3
  | { type: 'setClock'; action: 'pause' | 'resume' | 'speed'; speed?: number }
  // spec: CITY-RUNTIME-R002.4
  | { type: 'exportBugReport' }
  // spec: CITY-RUNTIME-R003.2
  | { type: 'save' }
  | { type: 'load' }
  | { type: 'exportSave' }
  | { type: 'importSave'; json: string }
  // spec: CITY-SOURCE-R009
  | { type: 'dispatchTask'; goal: string }
  // spec: CITY-AVATAR-R010.4
  | { type: 'playCinematic'; path: CinematicPath }

// spec: CITY-CONTROL-R006
/** Every `CityAction` type, checked exhaustive by the type checker. */
export const CITY_ACTION_TYPES = [
  'dispatch',
  'onboard',
  'focus',
  'overview',
  'setSelected',
  'speed',
  'setActivity',
  'setView',
  'scrub',
  'setAudio',
  'enterBuilding',
  'exitInterior',
  'startTour',
  'layoutEdit',
  'toggleFirstPerson',
  'openDialogue',
  'sendDialogue',
  'closeDialogue',
  'confirm',
  'setClock',
  'exportBugReport',
  'save',
  'load',
  'exportSave',
  'importSave',
  'dispatchTask',
  'playCinematic',
] as const satisfies readonly CityAction['type'][]

type MissingActionType = Exclude<CityAction['type'], (typeof CITY_ACTION_TYPES)[number]>
/** Fails to compile when a `CityAction` type is missing from `CITY_ACTION_TYPES`. */
export const CITY_ACTION_TYPES_EXHAUSTIVE: MissingActionType extends never ? true : never = true

/** Apply one action through the seam. `confirm`, `setClock`, `exportBugReport`, the save actions, `dispatchTask` and `playCinematic` are handled by the runtime, not the seam. */
export function applyAction(actions: CityActions, action: Exclude<CityAction, { type: 'confirm' | 'setClock' | 'exportBugReport' | 'save' | 'load' | 'exportSave' | 'importSave' | 'dispatchTask' | 'playCinematic' }>): void {
  switch (action.type) {
    case 'dispatch':
      return actions.dispatch()
    case 'onboard':
      return actions.onboard(action.connectorId)
    case 'focus':
      return actions.focus(action.x, action.z)
    case 'overview':
      return actions.overview()
    case 'setSelected':
      return actions.setSelected(action.hit)
    case 'speed':
      return actions.speed(action.value)
    case 'setActivity':
      return actions.setActivity(action.mode)
    case 'setView':
      return actions.setView(action.view)
    case 'scrub':
      return actions.scrub(action.offsetS)
    case 'setAudio':
      return actions.setAudio(action.on)
    case 'enterBuilding':
      return actions.enterBuilding(action.buildingId)
    case 'exitInterior':
      return actions.exitInterior()
    case 'startTour':
      return actions.startTour()
    case 'layoutEdit':
      void actions.layoutEdit(action.edit)
      return
    case 'toggleFirstPerson':
      return actions.toggleFirstPerson()
    case 'openDialogue':
      return actions.openDialogue(action.npcId)
    case 'sendDialogue':
      return actions.sendDialogue(action.npcId, action.message)
    case 'closeDialogue':
      return actions.closeDialogue()
  }
}
