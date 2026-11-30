// spec: UNSTACK-R002
import { describe, it, expect } from 'vitest';
import { createSplitConfirmation, confirmSplit, dismissSplit, isSplitPending, wasSplitConfirmed } from '../../../src/items/unstack/confirm.ts';
describe('UNSTACK-R002', () => {
  it('exports createSplitConfirmation', () => {
    expect(typeof createSplitConfirmation).toBe('function');
  });
  it('exports confirmSplit', () => {
    expect(typeof confirmSplit).toBe('function');
  });
  it('exports dismissSplit', () => {
    expect(typeof dismissSplit).toBe('function');
  });
  it('exports isSplitPending', () => {
    expect(typeof isSplitPending).toBe('function');
  });
  it('exports wasSplitConfirmed', () => {
    expect(typeof wasSplitConfirmed).toBe('function');
  });
});
