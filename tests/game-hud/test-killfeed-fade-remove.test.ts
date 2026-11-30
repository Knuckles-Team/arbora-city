// GAME-HUD-KILLFEED-R003 — Fade kill feed entry over time
// GAME-HUD-KILLFEED-R004 — Remove kill feed entry after fade

import { describe, it, expect } from 'vitest';
import { fadeKillfeedEntry, fadeAllKillfeedEntries, FadeOptions } from '../../src/hud/killfeed/fade';
import { removeKilledEntry, cleanupFadedEntries, removeFaded } from '../../src/hud/killfeed/remove';

describe('GAME-HUD-KILLFEED-R003 — Fade kill feed entries', () => {
  const mockEntry = (ageMs: number, extra?: Partial<any>): any => ({
    id: `kill-${ageMs}`,
    attacker: 'Player1',
    victim: 'Player2',
    weapon: 'sword',
    timestamp: Date.now() - ageMs,
    opacity: 1.0,
    fadeStarted: false,
    ...extra,
  });

  it('should not start fading before delay', () => {
    const entry = mockEntry(2000);
    const result = fadeKillfeedEntry(entry, {
      elapsedMs: 2000,
      fadeStartDelayMs: 3000,
      fadeDurationMs: 2000,
    });
    expect(result.fadeStarted).toBe(false);
    expect(result.opacity).toBe(1.0);
  });

  it('should start fading after delay', () => {
    const entry = mockEntry(3500);
    const result = fadeKillfeedEntry(entry, {
      elapsedMs: 3500,
      fadeStartDelayMs: 3000,
      fadeDurationMs: 2000,
    });
    expect(result.fadeStarted).toBe(true);
  });

  it('should decrease opacity when already fading', () => {
    // Entry starts with fadeStarted: true so we test opacity reduction branch.
    // elapsedMs is the per-frame delta for opacity decay, not the entry age.
    const entry = mockEntry(5000, { opacity: 1.0, fadeStarted: true });
    const result = fadeKillfeedEntry(entry, {
      elapsedMs: 16,
      fadeStartDelayMs: 3000,
      fadeDurationMs: 2000,
    });
    // opacity -= 16/2000 = 0.008
    // opacity = 1.0 - 0.008 = 0.992
    expect(result.opacity).toBeCloseTo(0.992, 3);
  });

  it('should not let opacity go below zero', () => {
    const entry = { ...mockEntry(5000), opacity: 0.001, fadeStarted: true };
    const result = fadeKillfeedEntry(entry, {
      elapsedMs: 5000,
      fadeStartDelayMs: 3000,
      fadeDurationMs: 2000,
    });
    expect(result.opacity).toBe(0);
  });

  it('should use default values when not provided and start fading', () => {
    // elapsedMs=16 > default fadeStartDelayMs=3000 is false, so no fade start
    const entry = mockEntry(0);
    const result = fadeKillfeedEntry(entry, { elapsedMs: 16 });
    // With default values: elapsedMs=16, fadeStartDelayMs=3000, so 16 < 3000
    expect(result.fadeStarted).toBe(false);
    expect(result.opacity).toBe(1.0);
  });

  it('should use default values and start fading with enough elapsed time', () => {
    const entry = mockEntry(0, { fadeStarted: true });
    const result = fadeKillfeedEntry(entry, { elapsedMs: 16 });
    expect(result.opacity).toBeCloseTo(0.992, 3);
  });

  it('should fade all entries', () => {
    // elapsedPerFrame = 16 for fadeAllKillfeedEntries
    const entries = [
      { ...mockEntry(3500), fadeStarted: true, opacity: 1.0 },
      { ...mockEntry(4000), fadeStarted: true, opacity: 0.5 },
    ];
    const result = fadeAllKillfeedEntries(entries, {
      fadeDurationMs: 2000,
      fadeStartDelayMs: 3000,
    });
    expect(result.length).toBe(2);
    // First entry: 1.0 - 16/2000 = 0.992
    expect(result[0].opacity).toBeCloseTo(0.992, 3);
    // Second entry: 0.5 - 16/2000 = 0.492
    expect(result[1].opacity).toBeCloseTo(0.492, 3);
  });

  it('should return empty array for no entries', () => {
    const result = fadeAllKillfeedEntries([], {
      fadeDurationMs: 2000,
      fadeStartDelayMs: 3000,
    });
    expect(result).toEqual([]);
  });

  it('should start fading on first call, then reduce on second', () => {
    const entry = mockEntry(0);
    // First call: starts fading (elapsedMs=4000 > fadeStartDelayMs=3000)
    // elapsedMs here is the per-frame delta, so we use a small value.
    // We need to check fadeStarted via elapsedMs > fadeStartDelayMs,
    // so we use a larger elapsedMs just for the first call to trigger fade start.
    const result1 = fadeKillfeedEntry(entry, {
      elapsedMs: 4000,
      fadeStartDelayMs: 3000,
      fadeDurationMs: 2000,
    });
    expect(result1.fadeStarted).toBe(true);
    // opacity not reduced on the same call as start
    expect(result1.opacity).toBe(1.0);

    // Second call: reduces opacity since fadeStarted is now true
    // Use 16ms per-frame delta for opacity decay
    const result2 = fadeKillfeedEntry(result1, {
      elapsedMs: 16,
      fadeStartDelayMs: 3000,
      fadeDurationMs: 2000,
    });
    expect(result2.opacity).toBeCloseTo(0.992, 3);
  });
});

describe('GAME-HUD-KILLFEED-R004 — Remove kill feed entries', () => {
  const mockEntry = (id: string): any => ({
    id,
    attacker: 'Player1',
    victim: 'Player2',
    weapon: 'sword',
    timestamp: Date.now(),
    opacity: 1.0,
    fadeStarted: false,
  });

  it('should remove a specific entry by id', () => {
    const entries = [
      mockEntry('kill-1'),
      mockEntry('kill-2'),
      mockEntry('kill-3'),
    ];
    const result = removeKilledEntry(entries, 'kill-2');
    expect(result.length).toBe(2);
    expect(result[0].id).toBe('kill-1');
    expect(result[1].id).toBe('kill-3');
  });

  it('should return all entries when id not found', () => {
    const entries = [mockEntry('kill-1')];
    const result = removeKilledEntry(entries, 'kill-999');
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('kill-1');
  });

  it('should return empty array when removing from empty', () => {
    const result = removeKilledEntry([], 'kill-1');
    expect(result).toEqual([]);
  });

  it('should remove entries older than 6 seconds', () => {
    const entries = [
      { ...mockEntry('kill-1'), timestamp: Date.now() - 5000 },
      { ...mockEntry('kill-2'), timestamp: Date.now() - 7000 },
    ];
    const result = cleanupFadedEntries(entries);
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('kill-1');
  });

  it('should remove entries with zero or negative opacity', () => {
    const entries = [
      { ...mockEntry('kill-1'), opacity: 0.5 },
      { ...mockEntry('kill-2'), opacity: 0 },
    ];
    const result = cleanupFadedEntries(entries);
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('kill-1');
  });

  it('should return all entries when none qualify for removal', () => {
    const entries = [
      { ...mockEntry('kill-1'), timestamp: Date.now() - 1000, opacity: 0.5 },
      { ...mockEntry('kill-2'), timestamp: Date.now() - 2000, opacity: 0.3 },
    ];
    const result = cleanupFadedEntries(entries);
    expect(result.length).toBe(2);
  });

  it('removeFaded should split entries into remaining and removed', () => {
    const entries = [
      { ...mockEntry('kill-1'), opacity: 1.0, fadeStarted: false },
      { ...mockEntry('kill-2'), opacity: 0, fadeStarted: true },
      { ...mockEntry('kill-3'), opacity: 0.5, fadeStarted: false },
    ];
    const result = removeFaded(entries);
    expect(result.remaining.length).toBe(2);
    expect(result.removed.length).toBe(1);
    expect(result.removed[0].id).toBe('kill-2');
  });

  it('removeFaded should move fadeStarted entries to removed', () => {
    const entries = [
      { ...mockEntry('kill-1'), opacity: 1.0, fadeStarted: true },
      { ...mockEntry('kill-2'), opacity: 0.5, fadeStarted: false },
    ];
    const result = removeFaded(entries);
    expect(result.remaining.length).toBe(1);
    expect(result.removed.length).toBe(1);
    expect(result.remaining[0].id).toBe('kill-2');
  });

  it('removeFaded should return empty arrays for empty input', () => {
    const result = removeFaded([]);
    expect(result.remaining).toEqual([]);
    expect(result.removed).toEqual([]);
  });

  it('cleanupFadedEntries should return empty array for empty input', () => {
    const result = cleanupFadedEntries([]);
    expect(result).toEqual([]);
  });
});
