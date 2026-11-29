// GAME-RENDERING-PARTICLES-R004 — Particle rendering
// spec: GAME-RENDERING-PARTICLES-R004

import { Particle } from './spawn.js';
import { ParticleTextureMode, ParticleBehavior } from './define.js';

/** Particle render vertex. */
export interface ParticleVertex {
  x: number; y: number; z: number;
  uvX: number; uvY: number;
  r: number; g: number; b: number; a: number;
}

/** Particle render batch (for batched rendering). */
export interface ParticleRenderBatch {
  /** Vertices (4 per particle, one quad). */
  vertices: Float32Array;
  /** Particle count. */
  count: number;
  /** Color attribute packed. */
  colors: Uint8Array;
}

/**
 * Sort particles back-to-front for correct alpha blending.
 * @param particles - Active particles.
 * @param cameraPos - Camera position for depth sorting.
 * @returns Sorted particles (far to near).
 */
export function sortParticlesBackToFront(
  particles: Particle[],
  cameraPos: { x: number; y: number; z: number },
): Particle[] {
  return particles
    .filter((p) => p.active)
    .sort((a, b) => {
      const distA = (a.x - cameraPos.x) ** 2 + (a.y - cameraPos.y) ** 2 + (a.z - cameraPos.z) ** 2;
      const distB = (b.x - cameraPos.x) ** 2 + (b.y - cameraPos.y) ** 2 + (b.z - cameraPos.z) ** 2;
      return distB - distA; // Far first
    });
}

/**
 * Generate vertex data for a particle quad.
 * @param particle - The particle to render.
 * @param cameraPos - Camera position (for billboard).
 * @returns 4 vertices (one quad).
 */
export function generateParticleVertices(
  particle: Particle,
  cameraPos: { x: number; y: number; z: number },
): ParticleVertex[] {
  const halfSize = particle.size * 0.5;
  const { r, g, b, a } = particle.type.color;
  const alpha = particle.alpha;

  // Billboard: face the camera
  const toCameraX = cameraPos.x - particle.x;
  const toCameraY = cameraPos.y - particle.y;
  const toCameraZ = cameraPos.z - particle.z;

  // Simple billboard (facing +Y axis for simplicity)
  const rightX = 1, rightY = 0, rightZ = 0;
  const upX = 0, upY = 1, upZ = 0;

  const verts: ParticleVertex[] = [
    // Bottom-left
    {
      x: particle.x - rightX * halfSize - upX * halfSize,
      y: particle.y - rightY * halfSize - upY * halfSize,
      z: particle.z - rightZ * halfSize - upZ * halfSize,
      uvX: 0, uvY: 0, r, g, b, a,
    },
    // Bottom-right
    {
      x: particle.x + rightX * halfSize - upX * halfSize,
      y: particle.y + rightY * halfSize - upY * halfSize,
      z: particle.z + rightZ * halfSize - upZ * halfSize,
      uvX: 1, uvY: 0, r, g, b, a,
    },
    // Top-right
    {
      x: particle.x + rightX * halfSize + upX * halfSize,
      y: particle.y + rightY * halfSize + upY * halfSize,
      z: particle.z + rightZ * halfSize + upZ * halfSize,
      uvX: 1, uvY: 1, r, g, b, a,
    },
    // Top-left
    {
      x: particle.x - rightX * halfSize + upX * halfSize,
      y: particle.y - rightY * halfSize + upY * halfSize,
      z: particle.z - rightZ * halfSize + upZ * halfSize,
      uvX: 0, uvY: 1, r, g, b, a,
    },
  ];

  return verts;
}

/**
 * Batch render particles into a single vertex buffer.
 * @param particles - Active particles.
 * @param cameraPos - Camera position.
 * @returns Render batch with packed vertex data.
 */
export function batchRenderParticles(
  particles: Particle[],
  cameraPos: { x: number; y: number; z: number },
): ParticleRenderBatch {
  const activeParticles = particles.filter((p) => p.active);
  const sorted = sortParticlesBackToFront(activeParticles, cameraPos);

  const vertexCount = sorted.length * 4; // 4 vertices per quad
  const vertices = new Float32Array(vertexCount * 3); // xyz per vertex
  const colors = new Uint8Array(vertexCount * 4); // rgba per vertex

  let vertIdx = 0;
  let colorIdx = 0;

  for (const particle of sorted) {
    const verts = generateParticleVertices(particle, cameraPos);
    for (let i = 0; i < 4; i++) {
      const v = verts[i];
      vertices[vertIdx++] = v.x;
      vertices[vertIdx++] = v.y;
      vertices[vertIdx++] = v.z;

      colors[colorIdx++] = v.r;
      colors[colorIdx++] = v.g;
      colors[colorIdx++] = v.b;
      colors[colorIdx++] = v.a;
    }
  }

  return { vertices, count: sorted.length, colors };
}

/**
 * Get the required vertex buffer size for rendering.
 * @param activeCount - Number of active particles.
 * @returns Required vertex count (4 per particle).
 */
export function getRenderVertexCount(activeCount: number): number {
  return activeCount * 4;
}
