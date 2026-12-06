/**
 * @file index.ts
 * @description The public entry of `@knuckles-team/arbora-city/engine` (CITY-PACKAGE-R001.4).
 * A host mounts the city with one call and drives it through the handle.
 */
import './city.css'
import { createCityRuntime, type CityHandle, type MountOptions } from './core/runtime'

export type { CityAction } from './core/actions'
export type { DebugResult, Diagnostics } from './control/debugCommands'
export type { ActionDescriptor } from './control/descriptors'
export type { InputBatchResult, InputOwner, InputSample, Pose } from './control/inputBatch'
export type { Observation, ObservedEntity } from './control/observe'
export type { PlayerCommand, PlayerCommandResult, Rejection } from './control/playerCommands'
export type { LogEntry } from './control/playerSurface'
export { CITY_QUERY_TYPES, QueryError, type CityQuery, type QueryRefusal } from './core/queries'
export type { ContextBuilding, ContextCharacter, ContextEvent } from './core/readContext'
export type { NpcInfo, NpcResponse } from './core/types'
export type {
  CityHandle,
  CityQuality,
  CitySnapshot,
  ConfirmRequest,
  MountOptions,
  PerfSample,
} from './core/runtime'

/** Mount one city into `container`. The handle's `dispose()` frees every resource. */
export function mountCity(container: HTMLElement, options: MountOptions): CityHandle {
  return createCityRuntime(container, options)
}

// spec: CITY-EARTH-R002
export * from './earth'
