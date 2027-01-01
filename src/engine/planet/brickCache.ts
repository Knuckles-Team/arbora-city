// spec: CITY-PLANET-R020.6
/**
 * @file brickCache.ts
 * @description CITY-PLANET-R020.6: the disk cache keeps slow work. Results
 * that take the CPU longer than 5 ms go to the cache: macro bricks, survey
 * tiles and folded edits. Its key is the brick key, the recipe digest and
 * the edit digest, and a lookup misses when any of the three differs. The
 * cache is at most 2 GiB -- the table's disk cache bound of
 * CITY-PERF-R019.6 -- in the private file system of the origin behind an
 * injected handle that the host supplies and the engine never opens a file
 * through, with the least recently used entry leaving first. A missing or
 * full disk changes nothing but time: a refused write stores nothing and
 * leaves the view complete.
 *
 * Determinism: the cache reads no clock, timer or random source; its order
 * is the order of the calls it receives.
 */

import { planetMemoryMiB } from '../core/budgets'

/** Results of at most this many milliseconds of CPU do not enter the cache. */
export const BRICK_CACHE_MIN_CPU_MS = 5

/** The cache bound in bytes: the table's disk cache of CITY-PERF-R019.6 (2 GiB). */
export const BRICK_CACHE_BYTES = planetMemoryMiB('desktop').diskCache * 1024 * 1024

/** The private file system of the origin, behind one handle the host supplies. */
export interface BrickCacheFs {
  /** The bytes of one path, or null when the entry is missing. */
  read(path: string): Uint8Array | null
  /** Write one entry; a missing or full disk throws and the caller changes nothing. */
  write(path: string, data: Uint8Array): void
  /** Remove one path; a missing path is not an error. */
  remove(path: string): void
}

/** What a cache is built over. */
export interface BrickCacheOptions {
  /** The handle to the private file system of the origin. */
  fs: BrickCacheFs
  /** The bound in bytes; the table's 2 GiB by default. */
  maxBytes?: number
}

/** The disk cache of slow brick work. */
export interface BrickCache {
  /** The bytes of one entry, or null: the brick key, the recipe digest and the edit digest must all match. */
  get(key: string, recipeDigest: string, editDigest: string): Uint8Array | null
  /** Store one result: only results whose CPU time exceeded 5 ms enter; a refused write stores nothing. */
  put(key: string, recipeDigest: string, editDigest: string, data: Uint8Array, cpuMs: number): boolean
  /** The bytes the cache holds. */
  bytes(): number
}

/** One entry's path: the brick key, the recipe digest and the edit digest name it. */
function entryPath(key: string, recipeDigest: string, editDigest: string): string {
  return `brick-cache/${key}/${recipeDigest}-${editDigest}`
}

/** Build one disk cache (CITY-PLANET-R020.6). */
export function createBrickCache(options: BrickCacheOptions): BrickCache {
  const maxBytes = options.maxBytes ?? BRICK_CACHE_BYTES
  // The entries in least-recently-used order: a Map keeps its insertion order.
  const order = new Map<string, number>()
  let total = 0

  const drop = (path: string): void => {
    const size = order.get(path)
    if (size === undefined) return
    order.delete(path)
    total -= size
    try {
      options.fs.remove(path)
    } catch {
      // A missing disk changes nothing but time.
    }
  }

  return {
    get(key, recipeDigest, editDigest) {
      const path = entryPath(key, recipeDigest, editDigest)
      if (!order.has(path)) return null
      let data: Uint8Array | null = null
      try {
        data = options.fs.read(path)
      } catch {
        data = null
      }
      if (data === null) {
        // The index holds it and the disk does not: the entry is gone, and a
        // missing disk changes nothing but time.
        drop(path)
        return null
      }
      // A hit touches the entry: it moves to the most recently used end.
      const size = order.get(path) as number
      order.delete(path)
      order.set(path, size)
      return data
    },
    put(key, recipeDigest, editDigest, data, cpuMs) {
      if (cpuMs <= BRICK_CACHE_MIN_CPU_MS) return false
      const path = entryPath(key, recipeDigest, editDigest)
      const size = data.byteLength
      if (size > maxBytes) return false
      try {
        options.fs.write(path, data)
      } catch {
        // A missing or full disk changes nothing but time: the write stores
        // nothing and the cache stays as it was.
        return false
      }
      const old = order.get(path)
      if (old !== undefined) {
        total -= old
        order.delete(path)
      }
      order.set(path, size)
      total += size
      // The least recently used entry leaves first.
      while (total > maxBytes) {
        const next = order.keys().next()
        if (next.done === true) break
        drop(next.value)
      }
      return true
    },
    bytes() {
      return total
    },
  }
}