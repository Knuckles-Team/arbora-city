// GAME-NPC-DIALOGUE-RADIO-R001 — Define radio types
import { describe, it, expect } from 'vitest';
import {
  defineRadioType,
  getRadioType,
  getAllRadioTypes,
  getRadioByFrequency,
  type RadioType,
} from '../../src/npc/dialogue/radio/define';

describe('GAME-NPC-DIALOGUE-RADIO-R001 — Define radio types', () => {
  describe('defineRadioType', () => {
    it('should create a radio type with defaults', () => {
      const radio = defineRadioType('Military', 156.8, 200);

      expect(radio.id).toMatch(/^radio-\d+$/);
      expect(radio.name).toBe('Military');
      expect(radio.frequency).toBe(156.8);
      expect(radio.range).toBe(200);
      expect(radio.encryption).toBe(false);
      expect(radio.staticLevel).toBe(0.1);
      expect(radio.enabled).toBe(true);
    });

    it('should accept all custom parameters', () => {
      const radio = defineRadioType('Secure', 450.5, 500, true, 0.5);

      expect(radio.name).toBe('Secure');
      expect(radio.frequency).toBe(450.5);
      expect(radio.range).toBe(500);
      expect(radio.encryption).toBe(true);
      expect(radio.staticLevel).toBe(0.5);
    });

    it('should auto-increment IDs', () => {
      const r1 = defineRadioType('First', 100, 100);
      const r2 = defineRadioType('Second', 200, 200);

      expect(r1.id).toMatch(/^radio-\d+$/);
      expect(r2.id).toMatch(/^radio-\d+$/);
      expect(r2.id).not.toBe(r1.id);
    });
  });

  describe('getRadioType', () => {
    it('should return the radio by ID', () => {
      const radio = defineRadioType('Test', 156.8, 100);
      const found = getRadioType(radio.id);

      expect(found).toBeDefined();
      expect(found!.name).toBe('Test');
    });

    it('should return undefined for unknown ID', () => {
      expect(getRadioType('unknown')).toBeUndefined();
    });
  });

  describe('getAllRadioTypes', () => {
    it('should return all enabled radios', () => {
      const countBefore = getAllRadioTypes().length;
      defineRadioType('NewRadio', 150, 150);
      const all = getAllRadioTypes();

      expect(all).toHaveLength(countBefore + 1);
      // All returned radios must be enabled
      all.forEach((r) => {
        expect(r.enabled).toBe(true);
      });
    });
  });

  describe('getRadioByFrequency', () => {
    it('should find a radio by frequency', () => {
      defineRadioType('Freq9999', 9999, 100);

      const found = getRadioByFrequency(9999);

      expect(found).toBeDefined();
      expect(found!.name).toBe('Freq9999');
    });

    it('should return undefined for unknown frequency', () => {
      const found = getRadioByFrequency(999.9);

      expect(found).toBeUndefined();
    });
  });
});
