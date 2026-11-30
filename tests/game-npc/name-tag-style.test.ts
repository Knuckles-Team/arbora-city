import { describe, it, expect, afterEach, afterAll } from 'vitest';
import {
  customizeNameTag,
  getCustomizedStyle,
  getColorForFaction,
  applyStyle,
  clearAllNameTagStyles,
  type CustomizedNameTagStyle,
} from '../../src/npc/name-tag/style'
import { renderNameTag, clearAllNameTags, getNameTagStyle } from '../../src/npc/name-tag/render'

afterAll(() => {
  clearAllNameTags();
  clearAllNameTagStyles();
});

describe('GAME-NPC-NAME-TAG-R003 — Customize name tag', () => {
  afterEach(() => {
    clearAllNameTags();
    clearAllNameTagStyles();
  });

  it('should customize a name tag with custom style', () => {
    customizeNameTag('npc-1', {
      fontSize: 20,
      color: '#ff0000',
      backgroundColor: '#ffffff',
      borderColor: '#000000',
      opacity: 0.8,
      showFaction: true,
      showHealth: true,
    });

    const style = getCustomizedStyle('npc-1');
    expect(style.fontSize).toBe(20);
    expect(style.color).toBe('#ff0000');
    expect(style.backgroundColor).toBe('#ffffff');
    expect(style.borderColor).toBe('#000000');
    expect(style.opacity).toBe(0.8);
    expect(style.showFaction).toBe(true);
    expect(style.showHealth).toBe(true);
  });

  it('should customize only specified fields', () => {
    customizeNameTag('npc-specified', { fontSize: 18 });

    const style = getCustomizedStyle('npc-specified');
    expect(style.fontSize).toBe(18);
    expect(style.color).toBe('#ffffff');
    expect(style.backgroundColor).toBe('#00000080');
    expect(style.borderColor).toBe('#ffffff40');
    expect(style.opacity).toBe(1);
    expect(style.showFaction).toBe(false);
    expect(style.showHealth).toBe(false);
  });

  it('should use defaults for non-customized NPC', () => {
    const style = getCustomizedStyle('npc-not-customized');
    expect(style.fontSize).toBe(14);
    expect(style.color).toBe('#ffffff');
    expect(style.backgroundColor).toBe('#00000080');
    expect(style.borderColor).toBe('#ffffff40');
    expect(style.opacity).toBe(1);
    expect(style.showFaction).toBe(false);
    expect(style.showHealth).toBe(false);
  });

  it('should override existing customizations', () => {
    customizeNameTag('npc-1', { fontSize: 20, color: '#ff0000' });
    customizeNameTag('npc-1', { fontSize: 16 });

    const style = getCustomizedStyle('npc-1');
    expect(style.fontSize).toBe(16);
    expect(style.color).toBe('#ff0000');
  });

  it('should support fontVariant', () => {
    customizeNameTag('npc-1', { fontVariant: 'monospace' });
    const style = getCustomizedStyle('npc-1');
    expect(style.fontVariant).toBe('monospace');
  });

  it('should not allow fontVariant to leak when not set', () => {
    const style = getCustomizedStyle('npc-no-variant');
    expect('fontVariant' in style).toBeFalsy();
  });

  it('should customize different NPCs independently', () => {
    customizeNameTag('npc-a', { fontSize: 20, color: '#ff0000' });
    customizeNameTag('npc-b', { fontSize: 12, color: '#00ff00' });

    expect(getCustomizedStyle('npc-a').fontSize).toBe(20);
    expect(getCustomizedStyle('npc-b').fontSize).toBe(12);
  });
});

describe('GAME-NPC-NAME-TAG-R003 — Faction colors', () => {
  it('should return correct color for guard faction', () => {
    expect(getColorForFaction('guard')).toBe('#4a90d9');
  });

  it('should return correct color for civilian faction', () => {
    expect(getColorForFaction('civilian')).toBe('#7cb342');
  });

  it('should return correct color for enemy faction', () => {
    expect(getColorForFaction('enemy')).toBe('#d32f2f');
  });

  it('should return correct color for merchant faction', () => {
    expect(getColorForFaction('merchant')).toBe('#f5a623');
  });

  it('should return white for unknown faction', () => {
    expect(getColorForFaction('unknown-faction')).toBe('#ffffff');
  });

  it('should return white for empty string faction', () => {
    expect(getColorForFaction('')).toBe('#ffffff');
  });

  it('should return white for null faction as string', () => {
    expect(getColorForFaction('null')).toBe('#ffffff');
  });
});

describe('GAME-NPC-NAME-TAG-R003 — Apply style', () => {
  afterEach(() => {
    clearAllNameTags();
    clearAllNameTagStyles();
  });

  it('should apply the customized color to the name', () => {
    customizeNameTag('npc-1', { color: '#ff0000' });
    const result = applyStyle('npc-1', 'Guard Captain', 'guard');

    expect(result.text).toBe('Guard Captain');
    expect(result.color).toBe('#ff0000');
    expect(result.factionLabel).toBeUndefined();
  });

  it('should use faction color when showFaction is true', () => {
    customizeNameTag('npc-1', { color: '#ff0000', showFaction: true });
    const result = applyStyle('npc-1', 'Guard Captain', 'guard');

    expect(result.color).toBe('#4a90d9');
    expect(result.factionLabel).toBe('[guard]');
  });

  it('should use faction color for enemy faction', () => {
    customizeNameTag('npc-1', { showFaction: true });
    const result = applyStyle('npc-1', 'Hostile', 'enemy');

    expect(result.color).toBe('#d32f2f');
    expect(result.factionLabel).toBe('[enemy]');
  });

  it('should use faction color for merchant faction', () => {
    customizeNameTag('npc-1', { showFaction: true });
    const result = applyStyle('npc-1', 'Shopkeeper', 'merchant');

    expect(result.color).toBe('#f5a623');
    expect(result.factionLabel).toBe('[merchant]');
  });

  it('should not include factionLabel when showFaction is false', () => {
    customizeNameTag('npc-1', { color: '#00ff00', showFaction: false });
    const result = applyStyle('npc-1', 'Civilian', 'civilian');

    expect(result.color).toBe('#00ff00');
    expect(result.factionLabel).toBeUndefined();
  });

  it('should handle empty faction label when showFaction is true', () => {
    customizeNameTag('npc-1', { showFaction: true });
    const result = applyStyle('npc-1', 'Nobody', '');

    expect(result.factionLabel).toBe('[unknown]');
  });

  it('should use default color for non-customized NPC', () => {
    const result = applyStyle('npc-default', 'Regular', 'guard');

    expect(result.color).toBe('#ffffff');
    expect(result.factionLabel).toBeUndefined();
  });

  it('should return only text when factionId is empty and no customizations', () => {
    const result = applyStyle('npc-none', 'Regular', '');

    expect(result.text).toBe('Regular');
    expect(result.color).toBe('#ffffff');
    expect(result.factionLabel).toBeUndefined();
  });

  it('should use customized color even with showFaction true for non-faction color', () => {
    customizeNameTag('npc-1', { color: '#999999', showFaction: true });
    const result = applyStyle('npc-1', 'Test', 'civilian');

    // Faction color should override custom color when showFaction is true
    expect(result.color).toBe('#7cb342');
  });

  it('should use custom color when factionId is empty with showFaction true', () => {
    customizeNameTag('npc-1', { color: '#ff00ff', showFaction: true });
    const result = applyStyle('npc-1', 'Unknown', '');

    // No matching faction color, so should use custom color
    expect(result.color).toBe('#ff00ff');
    expect(result.factionLabel).toBe('[unknown]');
  });
});
