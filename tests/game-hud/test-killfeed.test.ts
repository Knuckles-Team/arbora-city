// GAME-HUD-KILLFEED-R001 — Create kill feed entry
// GAME-HUD-KILLFEED-R002 — Display kill feed on screen

import { describe, it, expect } from 'vitest';
import { createKillfeedEntry, createKillfeedEntries, KillfeedEntryOptions } from '../../src/hud/killfeed/create';
import { displayKillfeed, getRecentKillfeed, KillfeedDisplayOptions } from '../../src/hud/killfeed/display';

describe('GAME-HUD-KILLFEED-R001 — Create kill feed entries', () => {
  it('should create an entry with attacker, victim, and weapon', () => {
    const entry = createKillfeedEntry({
      attacker: 'Player1',
      victim: 'Player2',
      weapon: 'sword',
    });
    expect(entry.attacker).toBe('Player1');
    expect(entry.victim).toBe('Player2');
    expect(entry.weapon).toBe('sword');
  });

  it('should generate a unique id', () => {
    const entry = createKillfeedEntry({
      attacker: 'A',
      victim: 'B',
      weapon: 'bow',
    });
    expect(entry.id).toMatch(/^kill-\d+-/);
  });

  it('should set timestamp to current time', () => {
    const before = Date.now();
    const entry = createKillfeedEntry({
      attacker: 'A',
      victim: 'B',
      weapon: 'gun',
    });
    const after = Date.now();
    expect(entry.timestamp).toBeGreaterThanOrEqual(before);
    expect(entry.timestamp).toBeLessThanOrEqual(after);
  });

  it('should start with full opacity', () => {
    const entry = createKillfeedEntry({
      attacker: 'A',
      victim: 'B',
      weapon: 'knife',
    });
    expect(entry.opacity).toBe(1.0);
  });

  it('should start with fade not started', () => {
    const entry = createKillfeedEntry({
      attacker: 'A',
      victim: 'B',
      weapon: 'bow',
    });
    expect(entry.fadeStarted).toBe(false);
  });

  it('should batch create entries', () => {
    const events = [
      { attacker: 'A', victim: 'B', weapon: 'sword' },
      { attacker: 'C', victim: 'D', weapon: 'gun' },
    ];
    const entries = createKillfeedEntries(events);
    expect(entries.length).toBe(2);
    expect(entries[0].attacker).toBe('A');
    expect(entries[1].attacker).toBe('C');
  });

  it('should preserve original event data in batch', () => {
    const events = [{ attacker: 'Alpha', victim: 'Beta', weapon: 'axe' }];
    const entries = createKillfeedEntries(events);
    expect(entries[0].attacker).toBe('Alpha');
    expect(entries[0].victim).toBe('Beta');
    expect(entries[0].weapon).toBe('axe');
  });

  it('should generate different ids for batch entries', () => {
    const events = [
      { attacker: 'A', victim: 'B', weapon: 'sword' },
      { attacker: 'C', victim: 'D', weapon: 'gun' },
    ];
    const entries = createKillfeedEntries(events);
    expect(entries[0].id).not.toBe(entries[1].id);
  });
});

describe('GAME-HUD-KILLFEED-R002 — Display kill feed on screen', () => {
  const mockEntry = (attacker: string, victim: string, weapon: string, ageMs: number = 0): any => ({
    id: `kill-mock-${attacker}`,
    attacker,
    victim,
    weapon,
    timestamp: Date.now() - ageMs,
    opacity: 1.0,
    fadeStarted: false,
  });

  it('should return an array of display lines', () => {
    const entry = mockEntry('Player1', 'Player2', 'sword');
    const lines = displayKillfeed([entry], {
      position: { x: 0, y: 0 },
      spacing: 20,
      maxVisible: 5,
    });
    expect(lines).toEqual(['Player1 [sword] Player2']);
  });

  it('should respect maxVisible limit', () => {
    const entries = [
      mockEntry('A1', 'B1', 'sword'),
      mockEntry('A2', 'B2', 'gun'),
      mockEntry('A3', 'B3', 'bow'),
      mockEntry('A4', 'B4', 'knife'),
    ];
    const lines = displayKillfeed(entries, {
      position: { x: 0, y: 0 },
      spacing: 20,
      maxVisible: 2,
    });
    expect(lines.length).toBe(2);
  });

  it('should sort entries by recency (newest first)', () => {
    const entries = [
      mockEntry('Old', 'X', 'sword', 3000),
      mockEntry('New', 'Y', 'gun', 500),
    ];
    const lines = displayKillfeed(entries, {
      position: { x: 0, y: 0 },
      spacing: 20,
      maxVisible: 5,
    });
    // Newer entry should appear first
    expect(lines[0]).toBe('New [gun] Y');
  });

  it('should filter out expired entries (older than 5 seconds)', () => {
    const entries = [
      mockEntry('Old', 'X', 'sword', 6000),
      mockEntry('New', 'Y', 'gun', 1000),
    ];
    const lines = displayKillfeed(entries, {
      position: { x: 0, y: 0 },
      spacing: 20,
      maxVisible: 5,
    });
    expect(lines.length).toBe(1);
    expect(lines[0]).toBe('New [gun] Y');
  });

  it('should use default formatting style', () => {
    const entry = mockEntry('Hero', 'Villain', 'laser');
    const lines = displayKillfeed([entry], {
      position: { x: 0, y: 0 },
      spacing: 10,
      maxVisible: 3,
    });
    expect(lines[0]).toBe('Hero [laser] Villain');
  });

  it('should return empty array when no entries', () => {
    const lines = displayKillfeed([], {
      position: { x: 0, y: 0 },
      spacing: 20,
      maxVisible: 5,
    });
    expect(lines).toEqual([]);
  });

  it('should return empty array when all entries are expired', () => {
    const entries = [
      mockEntry('A', 'B', 'sword', 7000),
      mockEntry('C', 'D', 'gun', 8000),
    ];
    const lines = displayKillfeed(entries, {
      position: { x: 0, y: 0 },
      spacing: 20,
      maxVisible: 5,
    });
    expect(lines).toEqual([]);
  });

  it('getRecentKillfeed should return entries sorted by recency', () => {
    const entries = [
      mockEntry('Old', 'X', 'sword', 3000),
      mockEntry('New', 'Y', 'gun', 500),
    ];
    const recent = getRecentKillfeed(entries, 1);
    expect(recent.length).toBe(1);
    expect(recent[0].attacker).toBe('New');
  });

  it('getRecentKillfeed should filter out fade-started entries', () => {
    const entries: any[] = [
      { ...mockEntry('A', 'B', 'sword'), fadeStarted: true },
      mockEntry('C', 'D', 'gun'),
    ];
    const recent = getRecentKillfeed(entries);
    expect(recent.length).toBe(1);
    expect(recent[0].attacker).toBe('C');
  });

  it('getRecentKillfeed with limit larger than array should return all non-faded', () => {
    const entries = [
      mockEntry('A', 'B', 'sword'),
      mockEntry('C', 'D', 'gun'),
      mockEntry('E', 'F', 'bow'),
    ];
    const recent = getRecentKillfeed(entries, 10);
    expect(recent.length).toBe(3);
  });

  it('getRecentKillfeed with zero limit should return empty array', () => {
    const entries = [mockEntry('A', 'B', 'sword')];
    const recent = getRecentKillfeed(entries, 0);
    expect(recent.length).toBe(0);
  });
});
