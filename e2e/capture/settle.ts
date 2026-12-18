/**
 * @file settle.ts
 * @description CITY-PACKAGE-R014.8: the settle check of the golden capture counts frame reads, never wall-clock time.
 * A slow host reads fewer frames per second, so a time budget fails there and passes on a fast host.
 */
// spec: CITY-PACKAGE-R014.8

/** The most frame digests one capture reads before it reports an unsettled frame. */
export const SETTLE_MAX_READS = 400

/**
 * Read frame digests until two in a row are equal.
 * @param readDigest - Reads one fresh frame digest.
 * @param maxReads - The most reads; defaults to `SETTLE_MAX_READS`.
 * @returns The number of reads it took.
 * @throws When `maxReads` digests never gave two equal ones in a row.
 */
export async function settle(readDigest: () => Promise<string>, maxReads: number = SETTLE_MAX_READS): Promise<number> {
  let previous: string | null = null
  for (let reads = 1; reads <= maxReads; reads++) {
    const digest = await readDigest()
    if (digest === previous) return reads
    previous = digest
  }
  throw new Error(`the frame did not settle within ${maxReads} reads`)
}
