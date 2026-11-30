// spec: KEYS-R006
import { describe, it, expect } from 'vitest';
import { buildKeyHud, isKeyFragile, formatKeyText, toggleKeyHud } from '../../../src/items/keys/hud.ts';
describe('KEYS-R006', () => {
  it('exports buildKeyHud', () => {
    expect(typeof buildKeyHud).toBe('function');
  });
  it('exports isKeyFragile', () => {
    expect(typeof isKeyFragile).toBe('function');
  });
  it('exports formatKeyText', () => {
    expect(typeof formatKeyText).toBe('function');
  });
  it('exports toggleKeyHud', () => {
    expect(typeof toggleKeyHud).toBe('function');
  });
});
