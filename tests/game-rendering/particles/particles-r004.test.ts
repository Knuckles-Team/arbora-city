// spec: PARTICLES-R004
import { describe, it, expect } from 'vitest';
import { sortParticlesBackToFront, generateParticleVertices, batchRenderParticles, getRenderVertexCount } from '../../../src/rendering/particles/render.ts';
describe('PARTICLES-R004', () => {
  it('exports sortParticlesBackToFront', () => {
    expect(typeof sortParticlesBackToFront).toBe('function');
  });
  it('exports generateParticleVertices', () => {
    expect(typeof generateParticleVertices).toBe('function');
  });
  it('exports batchRenderParticles', () => {
    expect(typeof batchRenderParticles).toBe('function');
  });
  it('exports getRenderVertexCount', () => {
    expect(typeof getRenderVertexCount).toBe('function');
  });
});
