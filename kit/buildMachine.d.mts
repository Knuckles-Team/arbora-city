export type KitBuildState = 'Pending' | 'Building' | 'Validating' | 'Passed' | 'Failed'
export type KitBuildEvent = 'Start' | 'Validate' | 'Pass' | 'Fail'
export const TRANSITIONS: Record<KitBuildState, Partial<Record<KitBuildEvent, KitBuildState>>>
export class KitBuildMachine {
  state: KitBuildState
  failure: unknown
  send(event: KitBuildEvent, detail?: unknown): KitBuildState
}
