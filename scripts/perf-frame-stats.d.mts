export const TARGET_P95_MS: number
export const MARGIN: number
export const SECTIONS: string[]
export function percentile(values: number[], p: number): number
export function sectionOf(stack: Array<{ functionName: string; url: string }>): string
export function profileShares(profile: { nodes: Array<{ id: number; callFrame: { functionName: string; url: string }; children?: number[] }>; samples: number[]; timeDeltas: number[] }): Record<string, number>
export function summarize(intervals: number[], shares: Record<string, number>): { frames: number; p50Ms: number; p95Ms: number; share: Record<string, number>; msPerFrame: Record<string, number>; idleShare: number }
export const EMPTY_CITY_P95_MS: number
export function parseAssertion(text: string): { name: string; max: number }
export function assertionValue(run: { p50Ms?: number; p95Ms?: number; msPerFrame?: Record<string, number>; census?: Record<string, number> }, name: string): number
export function checkAssertions(run: { p50Ms?: number; p95Ms?: number; msPerFrame?: Record<string, number>; census?: Record<string, number> }, assertions: string[]): Array<{ assertion: string; value: number }>
export function recommendCap(runs: Array<{ crowd: number; p95Ms: number }>, targetMs?: number, margin?: number): number | null
