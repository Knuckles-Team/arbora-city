// GAME-MODES-DEFENSE — Wave spawning and management
// spec: GAME-MODES-DEFENSE-R003
import { describe, it, expect, beforeEach } from 'vitest';
import {
  spawnWave,
  getSpawnedWaves,
  getWave,
  startWave,
  getNextWaveNumber,
  getCurrentWave,
  advanceWave,
  clearWaves,
} from '../../../src/modes/defense';
import { startDefenseMatch, resetDefense } from '../../../src/modes/defense';

describe('GAME-MODES-DEFENSE-R003 — Wave spawning and management', () => {
  beforeEach(() => {
    resetDefense();
    startDefenseMatch();
    clearWaves();
  });

  it('should spawn a wave with the specified number of enemies', () => {
    const wave = spawnWave(1, 5);
    expect(wave.waveNumber).toBe(1);
    expect(wave.enemies).toHaveLength(5);
    expect(wave.started).toBe(false);
  });

  it('should assign unique enemy IDs', () => {
    spawnWave(1, 3);
    const wave = getWave(1)!;
    expect(wave.enemies[0].id).toBe('enemy-w1-e0');
    expect(wave.enemies[1].id).toBe('enemy-w1-e1');
    expect(wave.enemies[2].id).toBe('enemy-w1-e2');
  });

  it('should position enemies evenly in a circle', () => {
    spawnWave(1, 4);
    const wave = getWave(1)!;
    // With 4 enemies, angles should be 0, π/2, π, 3π/2
    expect(wave.enemies[0].direction.x).toBeCloseTo(-1); // angle 0
    expect(wave.enemies[1].direction.z).toBeCloseTo(-1); // angle π/2
  });

  it('should position enemies at a distance of 200-300 from center', () => {
    spawnWave(1, 6);
    const wave = getWave(1)!;
    for (const enemy of wave.enemies) {
      const dist = Math.sqrt(enemy.position.x ** 2 + enemy.position.z ** 2);
      expect(dist).toBeGreaterThanOrEqual(200);
      expect(dist).toBeLessThanOrEqual(300);
    }
  });

  it('should mark direction toward the base', () => {
    spawnWave(1, 1);
    const wave = getWave(1)!;
    // Enemy at angle 0 means position at (distance, 0), direction should be (-1, 0)
    expect(wave.enemies[0].target).toBe('base');
    expect(wave.enemies[0].direction.x).toBeCloseTo(-1);
  });

  it('should return all spawned waves', () => {
    spawnWave(1, 3);
    spawnWave(2, 5);
    expect(getSpawnedWaves()).toHaveLength(2);
  });

  it('should get a specific wave by number', () => {
    spawnWave(1, 3);
    const wave = getWave(1);
    expect(wave).toBeDefined();
    expect(wave?.waveNumber).toBe(1);
  });

  it('should return undefined for non-existent wave', () => {
    spawnWave(1, 3);
    expect(getWave(2)).toBeUndefined();
  });

  it('should mark a wave as started', () => {
    spawnWave(1, 3);
    startWave(1);
    const wave = getWave(1)!;
    expect(wave.started).toBe(true);
  });

  it('should do nothing when starting a non-existent wave', () => {
    startWave(999);
    // Should not throw
    expect(getSpawnedWaves()).toHaveLength(0);
  });

  it('should track next wave number incrementally', () => {
    spawnWave(1, 3);
    spawnWave(2, 5);
    expect(getNextWaveNumber()).toBe(3);
  });

  it('should advance the current wave number', () => {
    startDefenseMatch();
    expect(getCurrentWave()).toBe(1);
    const next = advanceWave();
    expect(next).toBe(2);
    expect(getCurrentWave()).toBe(2);
  });

  it('should advance multiple waves', () => {
    startDefenseMatch();
    advanceWave();
    advanceWave();
    expect(getCurrentWave()).toBe(3);
  });

  it('should clear all wave data', () => {
    spawnWave(1, 3);
    spawnWave(2, 5);
    clearWaves();
    expect(getSpawnedWaves()).toHaveLength(0);
    expect(getNextWaveNumber()).toBe(1);
  });

  it('should handle zero enemies in wave', () => {
    const wave = spawnWave(0, 0);
    expect(wave.waveNumber).toBe(0);
    expect(wave.enemies).toHaveLength(0);
  });

  it('should handle large wave counts', () => {
    const wave = spawnWave(1, 50);
    expect(wave.enemies).toHaveLength(50);
    // Check enemy count is exactly right
    for (let i = 0; i < 50; i++) {
      expect(wave.enemies[i].id).toBe(`enemy-w1-e${i}`);
    }
  });
});
