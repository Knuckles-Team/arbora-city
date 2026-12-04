/**
 * @file hypot.ts
 * @description Euclidean length from `Math.sqrt`, which is correctly rounded on every engine.
 * `Math.hypot` is not (CITY-ARCH-R015), and path costs and crowd steps feed the state digest.
 */

/** The length of a 2D vector. */
export const hypot2 = (x: number, y: number): number => Math.sqrt(x * x + y * y)

/** The length of a 3D vector. */
export const hypot3 = (x: number, y: number, z: number): number => Math.sqrt(x * x + y * y + z * z)
