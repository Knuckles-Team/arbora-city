export interface HostRecord {
  node: string
  platform: string
  arch: string
  cpuModel: string
  cpuCount: number
  memoryGiB: number
  load1: number
  renderer: string
  software: boolean
}
export function hostRecord(renderer?: string): HostRecord
