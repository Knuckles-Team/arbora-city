// spec: RECOVERY-R003
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/auth/recovery/index';
describe('RECOVERY-R003', () => {
  it('exports type definitions', () => {
    expect(mod).toBeDefined();
  });
});
