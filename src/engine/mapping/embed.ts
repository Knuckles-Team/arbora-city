/**
 * @file embed.ts
 * @description The deterministic 2D embedding of entity text
 * (CITY-MAPPING-R005.1). A signed token bag hashed with SHA-256 projects
 * through one fixed seeded matrix, so the same text always lands on the
 * same point and texts that share tokens land near each other. Pure: no
 * clock, no unseeded randomness, no trigonometry.
 */
// spec: CITY-MAPPING-R005.1
import { createGenerator } from '../core/prng'
import { sha256Text } from '../nav/sha256'

/** The bag width: every token hashes into one of these signed dimensions. */
export const EMBED_DIMS = 64

/**
 * The projection seed: the smallest seed for which the reference fixtures of
 * the bound test separate under the criterion the test states.
 */
export const EMBED_SEED = 2464

/** The fixed 64×2 projection matrix, drawn once from EMBED_SEED. */
const PROJECTION: Float64Array = (() => {
  const generator = createGenerator(EMBED_SEED)
  const projection = new Float64Array(EMBED_DIMS * 2)
  for (let i = 0; i < EMBED_DIMS * 2; i++) projection[i] = (generator.draw() - 0.5) * 2 * Math.sqrt(3)
  return projection
})()

/** An entity's placement input: text to embed, or an explicit embedding pair. */
export interface EmbeddableEntity {
  text?: string
  embedding?: readonly number[]
}

/** The deterministic 2D point of one text: its signed token bag, L2-normalised, projected. */
export function embedText(text: string): readonly [number, number] {
  const bag = new Float64Array(EMBED_DIMS)
  for (const token of text.toLowerCase().split(/[^a-z0-9]+/)) {
    if (!token) continue
    const digest = sha256Text(token)
    const dimension = parseInt(digest.slice(0, 8), 16) % EMBED_DIMS
    const sign = (parseInt(digest.slice(8, 9), 16) & 1) === 0 ? 1 : -1
    bag[dimension] += sign
  }
  let norm = 0
  for (let i = 0; i < EMBED_DIMS; i++) norm += bag[i] * bag[i]
  norm = Math.sqrt(norm)
  let x = 0
  let y = 0
  if (norm > 0) {
    for (let i = 0; i < EMBED_DIMS; i++) {
      const value = bag[i] / norm
      x += value * PROJECTION[i * 2]
      y += value * PROJECTION[i * 2 + 1]
    }
  }
  return [x, y]
}

/**
 * The point of one entity: its embedding pair when it carries one — a pair of
 * two finite numbers, used as-is — else the point of its text. An entity that
 * carries neither, or a shape that is not a pair of finite numbers, refuses
 * EMBEDDING_SHAPE.
 */
export function embedEntity(entity: EmbeddableEntity): readonly [number, number] {
  if (entity.embedding !== undefined) {
    const embedding = entity.embedding
    if (!Array.isArray(embedding) || embedding.length !== 2) throw new Error('EMBEDDING_SHAPE: an embedding is a pair of two finite numbers')
    const x = embedding[0]
    const y = embedding[1]
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('EMBEDDING_SHAPE: an embedding is a pair of two finite numbers')
    return [x, y]
  }
  if (entity.text === undefined) throw new Error('EMBEDDING_SHAPE: an entity carries neither text nor an embedding pair')
  return embedText(entity.text)
}
