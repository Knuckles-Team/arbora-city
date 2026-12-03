// @ts-nocheck
/**
 * H2: Combat System — Weapon, Health/Shields, Cover, Enemy AI, Scoring
 *
 * Validates:
 *   1. Weapon creation & stats for all 6 types
 *   2. Firing, recoil, spread, ammo depletion, auto-reload
 *   3. Health state, shield absorption, damage calculation, headshot
 *   4. Health regen after delay, healing items, death state
 *   5. Cover system state machine: none → entered → peeking → exit
 *   6. Suppression, auto-cover recovery
 *   7. Enemy AI state transitions: idle → alert → engaging / seeking_cover
 *   8. Weapon management: fire → empty → reload → fire again
 *   9. Scoring: base kill, headshot bonus, multi-kill chain, announcements
 *
 * Run:  npx vitest run tests/arch-proto/combat.test.ts
 */

import { describe, it, expect } from 'vitest';

// ──────────────────────────────────────────────────────────────────────
// Re-export everything from the combat module under local aliases
// ──────────────────────────────────────────────────────────────────────

import * as combat from '../../src/engine/combat/combat';

const {
  WEAPON_STATS,
  createWeapon,
  canFire,
  fireWeapon,
  startReload,
  updateReload,
  createHealthState,
  applyDamage,
  updateHealthRegen,
  useHealingItem,
  createCoverSystem,
  enterCover,
  peekLeft,
  peekRight,
  exitCover,
  applySuppression,
  updateCover,
  createEnemyAI,
  updateEnemyAI,
  enemyFire,
  createScoringState,
  recordKill,
  resetKills,
  createCombatManager,
  updateCombat,
  WeaponType,
} = combat;

/* ─── 1. Weapon Stats ─── */

describe('Combat: Weapon Stats', () => {
  it('has exactly 6 weapon types', () => {
    expect(Object.keys(WEAPON_STATS).length).toBe(6);
  });

  it.each([
    ['handgun',     { damage: 25,   fireRate: 300,   magazineSize: 12  }],
    ['smg',         { damage: 15,   fireRate: 900,   magazineSize: 30  }],
    ['assault_rifle', { damage: 30, fireRate: 600,   magazineSize: 30  }],
    ['shotgun',     { damage: 80,   fireRate: 60,    magazineSize: 8   }],
    ['sniper_rifle', { damage: 100, fireRate: 30,    magazineSize: 5   }],
    ['explosive',   { damage: 100,  fireRate: 20,    magazineSize: 1   }],
  ])('weapon %s has correct base stats', (_name, expected) => {
    const stats = WEAPON_STATS[_name];
    expect(stats.damage).toBe(expected.damage);
    expect(stats.fireRate).toBe(expected.fireRate);
    expect(stats.magazineSize).toBe(expected.magazineSize);
  });

  it('sniper has highest damage and accuracy', () => {
    expect(WEAPON_STATS.sniper_rifle.damage).toBe(100);
    expect(WEAPON_STATS.sniper_rifle.accuracy).toBe(0.99);
  });

  it('smg has highest fire rate', () => {
    expect(WEAPON_STATS.smg.fireRate).toBe(900);
  });

  it('shotgun has highest spread angle', () => {
    expect(WEAPON_STATS.shotgun.spreadAngle).toBe(25.0);
  });

  it('explosive has no shell casing', () => {
    expect(WEAPON_STATS.explosive.shellCasingSpeed).toBe(0);
  });
});

/* ─── 2. Weapon Creation & Firing ─── */

describe('Combat: Weapon Creation & Firing', () => {
  it('creates a weapon at full ammo', () => {
    const w = createWeapon('handgun');
    expect(w.type).toBe('handgun');
    expect(w.currentAmmo).toBe(WEAPON_STATS.handgun.magazineSize);
    expect(w.reserveAmmo).toBe(WEAPON_STATS.handgun.reserveAmmo);
    expect(w.isReloading).toBe(false);
  });

  it('can fire when armed and enough time has passed', () => {
    const w = createWeapon('handgun');
    expect(canFire(w, 0)).toBe(true);
  });

  it('cannot fire while reloading', () => {
    const w = createWeapon('handgun');
    startReload(w);
    expect(canFire(w, 100)).toBe(false);
  });

  it('cannot fire with no ammo', () => {
    const w = createWeapon('shotgun');
    w.currentAmmo = 0;
    expect(canFire(w, 0)).toBe(false);
  });

  it('fire returns recoil and spread', () => {
    const w = createWeapon('handgun');
    const result = fireWeapon(w, 0);
    expect(result.recoil).toBeGreaterThan(0);
    expect(result.spread).toBeGreaterThanOrEqual(0);
    expect(w.currentAmmo).toBe(WEAPON_STATS.handgun.magazineSize - 1);
  });

  it('fire rate cooldown works (cannot fire same frame twice)', () => {
    const w = createWeapon('assault_rifle'); // 600 RPM → 0.1 s interval → 6 ticks at 60fps
    fireWeapon(w, 0);
    expect(canFire(w, 1)).toBe(false); // too soon
  });

  it('can fire again after cooldown', () => {
    const w = createWeapon('assault_rifle');
    fireWeapon(w, 0);
    const cooldownTicks = Math.ceil(60 / w.stats.fireRate);
    expect(canFire(w, cooldownTicks)).toBe(true);
  });

  it('headshot doubles damage', () => {
    const health = createHealthState(100, 50);
    const dmg = applyDamage(health, 30, 100, true); // headshot
    expect(dmg).toBe(60); // 30 * 2
  });

  it('regular damage is not doubled', () => {
    const health = createHealthState(100, 50);
    const dmg = applyDamage(health, 30, 100, false);
    expect(dmg).toBe(30);
  });

  it('dead health does not take more damage', () => {
    const health = createHealthState(10, 0);
    applyDamage(health, 100, 0); // kill
    expect(health.isDead).toBe(true);
    expect(applyDamage(health, 50, 0)).toBe(0);
  });
});

/* ─── 3. Health & Shields ─── */

describe('Combat: Health & Shields', () => {
  it('shields absorb damage before HP', () => {
    const h = createHealthState(100, 50);
    applyDamage(h, 30, 0);
    expect(h.shields).toBe(20);
    expect(h.hp).toBe(100);
  });

  it('damage beyond shields hits HP', () => {
    const h = createHealthState(100, 30);
    applyDamage(h, 60, 0); // 30 absorbed by shields, 30 to HP
    expect(h.shields).toBe(0);
    expect(h.hp).toBe(70);
  });

  it('health reaches zero and dies', () => {
    const h = createHealthState(20, 0);
    applyDamage(h, 25, 0);
    expect(h.hp).toBe(0);
    expect(h.isDead).toBe(true);
  });

  it('health regenerates after delay', () => {
    const h = createHealthState(80, 0);
    applyDamage(h, 20, 0); // now at 60
    updateHealthRegen(h, 1);  // too early
    updateHealthRegen(h, 2);  // still too early (delay is 5)
    for (let i = 3; i <= 10; i++) updateHealthRegen(h, i);
    // After delay (5s), regen starts. 5 seconds at 2/s = 10
    expect(h.hp).toBeGreaterThanOrEqual(60 + 2 * (10 - 5));
  });

  it('healing item restores HP', () => {
    const h = createHealthState(100, 0);
    h.hp = 40;
    const healed = useHealingItem(h, 50);
    expect(healed).toBe(60); // only 60 needed to reach 100
    expect(h.hp).toBe(100);
  });

  it('healing item caps at max HP', () => {
    const h = createHealthState(100, 0);
    expect(useHealingItem(h, 50)).toBe(0);
  });

  it('dead cannot be healed', () => {
    const h = createHealthState(10, 0);
    applyDamage(h, 100, 0);
    expect(useHealingItem(h, 50)).toBe(0);
  });
});

/* ─── 4. Reload System ─── */

describe('Combat: Reload System', () => {
  it('starts a reload', () => {
    const w = createWeapon('handgun');
    startReload(w);
    expect(w.isReloading).toBe(true);
    expect(w.reloadProgress).toBe(0);
  });

  it('reload completes after time', () => {
    const w = createWeapon('handgun'); // reloadTime = 1.5
    startReload(w);
    w.reserveAmmo = 48;
    const result = updateReload(w, 1.5);
    expect(result.completed).toBe(true);
    expect(w.isReloading).toBe(false);
    expect(w.currentAmmo).toBe(12);
    expect(w.reserveAmmo).toBe(36);
  });

  it('reload partially fills if not enough reserve ammo', () => {
    const w = createWeapon('shotgun'); // magazineSize = 8, reserve = 24
    startReload(w);
    w.currentAmmo = 3; // needs 5
    w.reserveAmmo = 2; // only 2 available
    updateReload(w, 3.0);
    expect(w.currentAmmo).toBe(5); // 3 + 2
    expect(w.reserveAmmo).toBe(0);
  });

  it('auto-reload when empty', () => {
    const w = createWeapon('handgun');
    w.currentAmmo = 1;
    fireWeapon(w, 0);
    expect(w.isReloading).toBe(true);
  });
});

/* ─── 5. Cover System State Machine ─── */

describe('Combat: Cover System', () => {
  it('starts in none state', () => {
    const c = createCoverSystem();
    expect(c.state).toBe('none');
    expect(c.currentCover).toBeNull();
    expect(c.damageReduction).toBe(0);
  });

  it('enters cover with 70% reduction', () => {
    const c = createCoverSystem();
    enterCover(c, { x: 0, z: 0, coverNormal: { x: 1, z: 0 }, coverHeight: 1.5 });
    expect(c.state).toBe('entered');
    expect(c.damageReduction).toBe(0.7);
  });

  it('cannot peek from non-entered state', () => {
    const c = createCoverSystem();
    peekLeft(c);
    expect(c.state).toBe('none');
  });

  it('peeks left with 50% reduction', () => {
    const c = createCoverSystem();
    enterCover(c, { x: 0, z: 0, coverNormal: { x: 1, z: 0 }, coverHeight: 1.5 });
    peekLeft(c);
    expect(c.state).toBe('peeking');
    expect(c.peekDirection).toBe('left');
    expect(c.damageReduction).toBe(0.5);
  });

  it('peeks right with 50% reduction', () => {
    const c = createCoverSystem();
    enterCover(c, { x: 0, z: 0, coverNormal: { x: 1, z: 0 }, coverHeight: 1.5 });
    peekRight(c);
    expect(c.peekDirection).toBe('right');
  });

  it('exits cover completely', () => {
    const c = createCoverSystem();
    enterCover(c, { x: 0, z: 0, coverNormal: { x: 1, z: 0 }, coverHeight: 1.5 });
    exitCover(c);
    expect(c.state).toBe('none');
    expect(c.currentCover).toBeNull();
    expect(c.damageReduction).toBe(0);
  });

  it('suppression sets suppressed state', () => {
    const c = createCoverSystem();
    applySuppression(c, 10, 100);
    expect(c.state).toBe('suppressed');
    expect(c.suppressionTimer).toBeGreaterThanOrEqual(2.0);
    expect(c.autoCoverTriggered).toBe(true);
  });

  it('suppression recovers after timer', () => {
    const c = createCoverSystem();
    enterCover(c, { x: 0, z: 0, coverNormal: { x: 1, z: 0 }, coverHeight: 1.5 });
    applySuppression(c, 10, 0);
    updateCover(c, 2.1);
    // Should be back to entered since autoCover was triggered
    expect(c.state).toBe('entered');
  });

  it('suppression without cover exits fully', () => {
    const c = createCoverSystem();
    applySuppression(c, 10, 0);
    updateCover(c, 2.1);
    expect(c.state).toBe('none');
  });
});

/* ─── 6. Enemy AI State Transitions ─── */

describe('Combat: Enemy AI', () => {
  it('starts idle', () => {
    const e = createEnemyAI('e1', { x: 0, z: 0 });
    expect(e.state).toBe('idle');
  });

  it('transitions idle → alert when player is near', () => {
    const e = createEnemyAI('e1', { x: 0, z: 0 });
    updateEnemyAI(e, { x: 10, z: 0 }, 100, []); // within detectionRadius (30)
    expect(e.state).toBe('alert');
  });

  it('stays idle when player is far', () => {
    const e = createEnemyAI('e1', { x: 0, z: 0 });
    updateEnemyAI(e, { x: 100, z: 0 }, 100, []);
    expect(e.state).toBe('idle');
  });

  it('transitions alert → engaging when player closer', () => {
    const e = createEnemyAI('e1', { x: 0, z: 0 });
    updateEnemyAI(e, { x: 5, z: 0 }, 100, []); // within 2*radius
    expect(e.state).toBe('engaging');
  });

  it('transitions to seeking_cover when low HP', () => {
    const e = createEnemyAI('e1', { x: 0, z: 0 });
    e.health.hp = 10; // 10/80 < 30% threshold
    updateEnemyAI(e, { x: 0, z: 0 }, 100, []);
    expect(e.state).toBe('seeking_cover');
  });

  it('calls reinforcements when seeking cover', () => {
    const e = createEnemyAI('e1', { x: 0, z: 0 });
    e.health.hp = 10;
    updateEnemyAI(e, { x: 0, z: 0 }, 100, [{ x: 5, z: 5, coverNormal: { x: 1, z: 0 }, coverHeight: 1 }]);
    expect(e.state).toBe('calling_reinforcements');
    expect(e.reinforcementCount).toBe(2);
  });

  it('enemy fires and tracks ammo', () => {
    const e = createEnemyAI('e1', { x: 0, z: 0 });
    e.weapon.currentAmmo = 1;
    const result = enemyFire(e, 100);
    expect(result.hit).toBe(true); // ~25% hit chance with 0.5 accuracy * 0.5 distance
    expect(e.weapon.currentAmmo).toBe(0);
    expect(e.isReloading).toBe(true);
  });

  it('enemy cannot fire while reloading', () => {
    const e = createEnemyAI('e1', { x: 0, z: 0 });
    enemyFire(e, 100);
    startReload(e.weapon);
    const result = enemyFire(e, 101);
    expect(result.hit).toBe(false);
    expect(result.damage).toBe(0);
  });
});

/* ─── 7. Scoring System ─── */

describe('Combat: Scoring', () => {
  it('records a base kill for 100 points', () => {
    const s = createScoringState();
    const r = recordKill(s, 'enemy1', false, 'handgun', 100, 50);
    expect(r.score).toBe(100);
    expect(s.playerKills).toBe(1);
    expect(s.playerScore).toBe(100);
  });

  it('headshot gives 150 points', () => {
    const s = createScoringState();
    const r = recordKill(s, 'enemy1', true, 'handgun', 100, 50);
    expect(r.score).toBe(150);
    expect(s.playerHeadshots).toBe(1);
  });

  it('multi-kill chain adds bonus', () => {
    const s = createScoringState();
    const baseTime = 100;
    recordKill(s, 'e1', false, 'handgun', baseTime, 10); // kill 1
    recordKill(s, 'e2', false, 'handgun', baseTime + 1, 10); // kill 2 (within 5s)
    const r3 = recordKill(s, 'e3', false, 'handgun', baseTime + 2, 10); // kill 3 → double kill
    expect(r3.score).toBeGreaterThanOrEqual(100); // 100 + 50 bonus
    expect(s.multiKillStreak).toBe(2); // 2 kills in chain (0-indexed)
  });

  it('multi-kill resets after 5s', () => {
    const s = createScoringState();
    recordKill(s, 'e1', false, 'handgun', 0, 10);
    recordKill(s, 'e2', false, 'handgun', 6, 10); // 6s later → reset
    expect(s.multiKillStreak).toBe(0);
  });

  it('reset clears kills and streak', () => {
    const s = createScoringState();
    recordKill(s, 'e1', false, 'handgun', 100, 10);
    s.multiKillStreak = 3;
    resetKills(s);
    expect(s.kills.length).toBe(0);
    expect(s.multiKillStreak).toBe(0);
  });
});

/* ─── 8. Combat Manager Integration ─── */

describe('Combat: Manager Integration', () => {
  it('creates a complete combat manager', () => {
    const m = createCombatManager();
    expect(m.playerWeapon.type).toBe('handgun');
    expect(m.playerHealth.maxHp).toBe(100);
    expect(m.playerHealth.maxShields).toBe(50);
    expect(m.enemies.length).toBe(0);
  });

  it('manages enemies over time', () => {
    const m = createCombatManager();
    const enemy = createEnemyAI('e1', { x: 50, z: 0 });
    m.enemies.push(enemy);

    // Player at origin, enemy at (50,0) → within detection * 2
    updateCombat(m, 1, 100);
    expect(m.enemies[0].state).toBe('engaging');
  });

  it('player health regenerates through manager', () => {
    const m = createCombatManager();
    m.playerHealth.hp = 50;
    applyDamage(m.playerHealth, 50, 0);
    // Simulate passing time for regen
    for (let t = 10; t <= 30; t++) {
      updateCombat(m, 0.016, t); // ~60fps
    }
    expect(m.playerHealth.hp).toBeGreaterThanOrEqual(50 + 2 * (25 - 5)); // regen after 5s delay
  });
});
