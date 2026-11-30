// spec: SPRING-R001
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/physics/spring/create';
describe('SPRING-R001', () => {
  it('exports function createSpring', () => {
    expect(typeof mod.createSpring).toBe('function');
  });
  it('function createSpring is exported', () => {
    expect(typeof mod.createSpring).toBe('function');
  });
  it('function createSpringWithRestLength is exported', () => {
    expect(typeof mod.createSpringWithRestLength).toBe('function');
  });
});
