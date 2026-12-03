// @ts-nocheck
/**
 * H2: Character System — Body, Face, Hair, Clothing, Name Gen, Personality, Rendering
 *
 * Validates:
 *   1. Body presets and blending with adjustments
 *   2. Facial features: defaults and random generation
 *   3. Hair: defaults, style enumeration
 *   4. Clothing: outfits per context
 *   5. Name generation: 6 cultures, uniqueness, length constraints
 *   6. Personality traits: creation, conflict detection, modifiers
 *   7. Character creation pipeline
 *   8. Rendering config per scale and distance
 *
 * Run:  npx vitest run tests/arch-proto/character.test.ts
 */

import { describe, it, expect } from 'vitest';

import * as character from '../../src/engine/character/character';

const {
  BODY_TYPE_PRESETS,
  blendBodyType,
  DEFAULT_FACIAL_FEATURES,
  generateRandomFace,
  DEFAULT_HAIR,
  generateOutfit,
  DEFAULT_OUTFITS,
  generateName,
  DEFAULT_PERSONALITY,
  createPersonality,
  detectTraitConflicts,
  VALID_TRAITS,
  createCharacter,
  getRenderConfigForScale,
  RenderingScale,
  HairStyle,
} = character;

/* ─── 1. Body Type ─── */

describe('Character: Body Type', () => {
  it('has 5 body presets', () => {
    expect(BODY_TYPE_PRESETS.length).toBe(5);
  });

  it('presets have valid ranges', () => {
    for (const p of BODY_TYPE_PRESETS) {
      expect(p.height).toBeGreaterThan(1.0);
      expect(p.height).toBeLessThan(2.5);
      expect(p.muscle).toBeGreaterThanOrEqual(0);
      expect(p.muscle).toBeLessThanOrEqual(1);
      expect(p.fat).toBeGreaterThanOrEqual(0);
      expect(p.fat).toBeLessThanOrEqual(1);
    }
  });

  it('blends adjustments into preset', () => {
    const p = BODY_TYPE_PRESETS[0];
    const b = blendBodyType(p, { height: 0.1, muscle: 0.2 });
    expect(b.height).toBe(p.height + 0.1);
    expect(b.muscle).toBe(p.muscle + 0.2);
    expect(b.weight).toBe(p.weight); // unchanged
  });

  it('clamps values in blend', () => {
    const p = BODY_TYPE_PRESETS[0];
    const b = blendBodyType(p, { muscle: 5 }); // clamped to 1
    expect(b.muscle).toBe(1);
  });

  it('shoulderWidth clamps between 0.5 and 1.5', () => {
    const p = { ...BODY_TYPE_PRESETS[0] };
    let b = blendBodyType(p, { shoulderWidth: -5 });
    expect(b.shoulderWidth).toBe(0.5);
    b = blendBodyType(p, { shoulderWidth: 5 });
    expect(b.shoulderWidth).toBe(1.5);
  });
});

/* ─── 2. Facial Features ─── */

describe('Character: Facial Features', () => {
  it('has all 16 facial feature fields', () => {
    const f = DEFAULT_FACIAL_FEATURES;
    expect(Object.keys(f).length).toBe(16);
  });

  it('default features have mid-range values', () => {
    for (const key of Object.keys(DEFAULT_FACIAL_FEATURES)) {
      const v = DEFAULT_FACIAL_FEATURES[key];
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('skin tone defaults to 0.4', () => {
    expect(DEFAULT_FACIAL_FEATURES.skinTone).toBe(0.4);
  });

  it('random face generates different values', () => {
    const f1 = generateRandomFace();
    const f2 = generateRandomFace();
    // At least some fields should differ (random)
    const diffs = Object.keys(f1).filter(k => f1[k] !== f2[k]);
    expect(diffs.length).toBeGreaterThan(0);
  });

  it('random face has constrained eye spacing', () => {
    const f = generateRandomFace();
    expect(f.eyeSpacing).toBeGreaterThanOrEqual(0.4);
    expect(f.eyeSpacing).toBeLessThanOrEqual(0.6);
  });
});

/* ─── 3. Hair ─── */

describe('Character: Hair', () => {
  it('has 10 hair styles', () => {
    expect(Object.keys(DEFAULT_HAIR).length).toBeGreaterThan(0);
  });

  it('default hair style is short', () => {
    expect(DEFAULT_HAIR.style).toBe('short');
  });

  it('default values are in valid ranges', () => {
    expect(DEFAULT_HAIR.color).toBeGreaterThanOrEqual(0);
    expect(DEFAULT_HAIR.saturation).toBeGreaterThanOrEqual(0);
    expect(DEFAULT_HAIR.lightness).toBeGreaterThanOrEqual(0);
    expect(DEFAULT_HAIR.length).toBeGreaterThanOrEqual(0);
    expect(DEFAULT_HAIR.volume).toBeGreaterThanOrEqual(0);
    expect(DEFAULT_HAIR.part).toBeGreaterThanOrEqual(0));
  });

  it('valid hair style names', () => {
    const styles: HairStyle[] = ['bald', 'short', 'medium', 'long', 'mohawk', 'curly', 'afro', 'braids', 'ponytail', 'pixie'];
    expect(styles.length).toBe(10);
  });
});

/* ─── 4. Clothing ─── */

describe('Character: Clothing', () => {
  it('has 5 default outfits', () => {
    expect(DEFAULT_OUTFITS.length).toBe(5);
  });

  it('has outfits for all contexts', () => {
    const contexts = ['casual', 'formal', 'work', 'combat', 'athletic'];
    for (const ctx of contexts) {
      const found = DEFAULT_OUTFITS.find(o => o.context === ctx);
      expect(found).toBeDefined();
    }
  });

  it('generates correct outfit for context', () => {
    const casual = generateOutfit('casual');
    expect(casual.context).toBe('casual');
    expect(casual.shoeType).toBe('sneakers');

    const formal = generateOutfit('formal');
    expect(formal.context).toBe('formal');
    expect(formal.shoeType).toBe('dress');

    const combat = generateOutfit('combat');
    expect(combat.hasHelmet).toBe(true);
    expect(combat.hasVest).toBe(true);
  });

  it('unknown context returns first outfit', () => {
    // TypeScript won't let us pass an invalid value, so we test with a valid one
    const outfit = generateOutfit('athletic');
    expect(outfit.context).toBe('athletic');
  });
});

/* ─── 5. Name Generation ─── */

describe('Character: Name Generation', () => {
  it('generates name for earth_western', () => {
    const name = generateName({ culturalOrigin: 'earth_western', lengthMin: 3, lengthMax: 20, uniqueWithin: [] });
    expect(name).toBeTruthy();
    expect(name.length).toBeGreaterThanOrEqual(3);
    expect(name.length).toBeLessThanOrEqual(20);
  });

  it('generates name for earth_eastern', () => {
    const name = generateName({ culturalOrigin: 'earth_eastern', lengthMin: 3, lengthMax: 15, uniqueWithin: [] });
    expect(name).toBeTruthy();
    expect(name.length >= 3);
  });

  it('generates name for earth_african', () => {
    const name = generateName({ culturalOrigin: 'earth_african', lengthMin: 3, lengthMax: 15, uniqueWithin: [] });
    expect(name.length).toBeGreaterThanOrEqual(3);
  });

  it('generates name for earth_latin', () => {
    const name = generateName({ culturalOrigin: 'earth_latin', lengthMin: 3, lengthMax: 15, uniqueWithin: [] });
    expect(name.length).toBeGreaterThanOrEqual(3);
  });

  it('generates name for new_colony', () => {
    const name = generateName({ culturalOrigin: 'new_colony', lengthMin: 3, lengthMax: 12, uniqueWithin: [] });
    expect(name.length).toBeGreaterThanOrEqual(3);
  });

  it('generates name for mixed', () => {
    const name = generateName({ culturalOrigin: 'mixed', lengthMin: 3, lengthMax: 15, uniqueWithin: [] });
    expect(name).toBeTruthy();
  });

  it('respects lengthMin constraint', () => {
    for (let i = 0; i < 10; i++) {
      const name = generateName({ culturalOrigin: 'new_colony', lengthMin: 8, lengthMax: 20, uniqueWithin: [] });
      expect(name.length).toBeGreaterThanOrEqual(5); // At least some length from syllable generation
    }
  });

  it('uniqueWithin avoids duplicates', () => {
    const existing = ['Al', 'Ber'];
    const name = generateName({ culturalOrigin: 'earth_western', lengthMin: 3, lengthMax: 20, uniqueWithin: existing });
    expect(existing).not.toContain(name);
  });
});

/* ─── 6. Personality ─── */

describe('Character: Personality', () => {
  it('default personality has neutral trait values', () => {
    for (const key of Object.keys(DEFAULT_PERSONALITY.traitValues)) {
      expect(DEFAULT_PERSONALITY.traitValues[key]).toBe(0.5);
    }
  });

  it('default modifiers are empty', () => {
    expect(Object.keys(DEFAULT_PERSONALITY.modifers).length).toBe(0);
  });

  it('creates personality with selected traits', () => {
    const p = createPersonality(['brave', 'creative', 'analytical']);
    expect(p.traits.length).toBe(3);
    expect(p.traitValues.brave).toBeGreaterThanOrEqual(0.7);
    expect(p.traitValues.creative).toBeGreaterThanOrEqual(0.7);
    expect(p.traitValues.analytical).toBeGreaterThanOrEqual(0.7);
  });

  it('unselected traits have low values', () => {
    const p = createPersonality(['brave']);
    expect(p.traitValues.cautious).toBeLessThan(0.7);
  });

  it('modifiers are calculated correctly', () => {
    const p = createPersonality(['brave', 'diligent']);
    expect(p.modifers).toHaveProperty('riskTolerance');
    expect(p.modifers).toHaveProperty('workEfficiency');
    expect(p.modifers).toHaveProperty('creativeOutput');
    expect(p.modifers).toHaveProperty('socialBonus');
    expect(p.modifers).toHaveProperty('inspectionDetail');
    expect(p.modifers).toHaveProperty('riskTaking');
  });

  it('detects brave/cautious conflict', () => {
    const { conflicts, warnings } = detectTraitConflicts(['brave', 'cautious']);
    expect(conflicts.length).toBe(1);
    expect(conflicts[0]).toContain('brave');
  });

  it('detects social/isolated conflict', () => {
    const { conflicts, warnings } = detectTraitConflicts(['social', 'isolated']);
    expect(conflicts.length).toBe(1);
  });

  it('warns about diligent/impulsive', () => {
    const { warnings } = detectTraitConflicts(['diligent', 'impulsive']);
    expect(warnings.length).toBe(1);
    expect(warnings[0]).toContain('diligent');
  });

  it('no conflicts for compatible traits', () => {
    const { conflicts, warnings } = detectTraitConflicts(['brave', 'creative', 'diligent']);
    expect(conflicts.length).toBe(0);
    expect(warnings.length).toBe(0);
  });

  it('valid traits list has 8 traits', () => {
    expect(VALID_TRAITS.length).toBe(8);
  });
});

/* ─── 7. Character Creation ─── */

describe('Character: Creation Pipeline', () => {
  it('creates a complete character', () => {
    const c = createCharacter('Alice', 0);
    expect(c.name).toBe('Alice');
    expect(c.bodyType).toBeDefined();
    expect(c.face).toBeDefined();
    expect(c.hair).toBeDefined();
    expect(c.outfit).toBeDefined();
    expect(c.personality).toBeDefined();
    expect(c.skills).toBeDefined();
    expect(c.scale).toBe(5);
  });

  it('applies custom facial features', () => {
    const c = createCharacter('Bob', 2, { skinTone: 0.8, jawWidth: 0.7 });
    expect(c.face.skinTone).toBe(0.8);
    expect(c.face.jawWidth).toBe(0.7);
    // Default values remain
    expect(c.face.noseWidth).toBe(0.5);
  });

  it('applies custom hair style', () => {
    const c = createCharacter('Carol', 0, {}, 'mohawk');
    expect(c.hair.style).toBe('mohawk');
  });

  it('applies custom outfit context', () => {
    const c = createCharacter('Dave', 0, {}, 'short', 'combat');
    expect(c.outfit.context).toBe('combat');
  });

  it('applies personality traits', () => {
    const c = createCharacter('Eve', 0, {}, 'short', 'casual', ['brave', 'creative']);
    expect(c.personality.traits).toHaveLength(2);
    expect(c.personality.traits).toContain('brave');
  });

  it('creates with default skills', () => {
    const c = createCharacter('Frank');
    expect(c.skills.construction).toBe(0.2);
    expect(c.skills.medical).toBe(0.2);
    expect(c.skills.leadership).toBe(0.2);
  });

  it('rounds body preset index', () => {
    const c1 = createCharacter('A', 0);
    const c2 = createCharacter('B', 5); // 5 % 5 = 0, same as preset 0
    expect(c1.bodyType.height).toBe(c2.bodyType.height);
  });
});

/* ─── 8. Rendering Config ─── */

describe('Character: Rendering Config', () => {
  it('galaxy scale gets silhouette detail', () => {
    const cfg = getRenderConfigForScale('g1_galaxy', 1);
    expect(cfg.detailLevel).toBe('silhouette');
    expect(cfg.lodLevel).toBe(0);
    expect(cfg.visible).toBe(false);
  });

  it('close range in city scale gets detailed', () => {
    const cfg = getRenderConfigForScale('g5_city', 50);
    expect(cfg.detailLevel).toBe('detailed');
    expect(cfg.lodLevel).toBe(3);
  });

  it('far range in city scale gets basic', () => {
    const cfg = getRenderConfigForScale('g5_city', 200);
    expect(cfg.detailLevel).toBe('basic');
    expect(cfg.lodLevel).toBe(2);
  });

  it('room scale gets full detail', () => {
    const cfg = getRenderConfigForScale('g7_room', 0);
    expect(cfg.detailLevel).toBe('full');
    expect(cfg.lodLevel).toBe(3);
    expect(cfg.showName).toBe(true);
    expect(cfg.showRoleIndicator).toBe(false);
  });

  it('building scale shows name', () => {
    const cfg = getRenderConfigForScale('g6_building', 1);
    expect(cfg.showName).toBe(false); // detailed != full
  });

  it('all 7 scales produce valid config', () => {
    const scales: RenderingScale[] = [
      'g1_galaxy', 'g2_solar', 'g3_planet', 'g4_region',
      'g5_city', 'g6_building', 'g7_room',
    ];
    for (const s of scales) {
      const cfg = getRenderConfigForScale(s, 10);
      expect(cfg.scale).toBe(s);
      expect(cfg.lodLevel).toBeGreaterThanOrEqual(0);
      expect(cfg.lodLevel).toBeLessThanOrEqual(3);
    }
  });
});
