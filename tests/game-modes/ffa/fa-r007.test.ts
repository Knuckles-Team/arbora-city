// spec: FA-R007
import { describe, it, expect } from 'vitest';
import * as mod from '../../../../src/modes/ffa/end';
describe('FA-R007', () => {
  it('exports function endFFAMatch', () => {
    expect(typeof mod.endFFAMatch).toBe('function');
  });
  it('function endFFAMatch is exported', () => {
    expect(typeof mod.endFFAMatch).toBe('function');
  });
  it('function shouldEndOnTimer is exported', () => {
    expect(typeof mod.shouldEndOnTimer).toBe('function');
  });
  it('function shouldEndOnElimination is exported', () => {
    expect(typeof mod.shouldEndOnElimination).toBe('function');
  });
});
