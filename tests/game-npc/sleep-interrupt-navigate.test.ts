// GAME-NPC-SLEEP-R005 / R006 — Sleep interrupt and navigate
import { describe, it, expect, beforeEach } from 'vitest';
import type { TilePos } from '../../src/npc/base-types.ts';

describe('GAME-NPC-SLEEP-R005 — Sleep interrupt', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should interrupt sleep with a reason', async () => {
    const { initiateSleep } = await import('../../src/npc/sleep/sleep.ts');
    const { interruptSleep } = await import('../../src/npc/sleep/interrupt.ts');

    initiateSleep('npc-interrupt', 0, 0, 50);
    const result = interruptSleep('npc-interrupt', 'loud noise');

    expect(result.npcId).toBe('npc-interrupt');
    expect(result.reason).toBe('loud noise');
    expect(result.interrupted).toBe(true);
    expect(result.qualityLoss).toBe(0.5);
  });

  it('should return no quality loss for already awake NPC', async () => {
    const { interruptSleep } = await import('../../src/npc/sleep/interrupt.ts');

    const result = interruptSleep('npc-awake-interrupt', 'noise');
    expect(result.interrupted).toBe(false);
    expect(result.qualityLoss).toBe(0);
  });

  it('should wake the NPC on interrupt', async () => {
    const { initiateSleep, isSleeping } = await import('../../src/npc/sleep/sleep.ts');
    const { interruptSleep } = await import('../../src/npc/sleep/interrupt.ts');

    initiateSleep('npc-int-wake', 0, 0, 50);
    interruptSleep('npc-int-wake', 'door slams');
    expect(isSleeping('npc-int-wake')).toBe(false);
  });
});

describe('GAME-NPC-SLEEP-R006 — Navigate to bedroom', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should navigate to assigned bedroom', async () => {
    const { assignBedroom } = await import('../../src/npc/sleep/assign.ts');
    const { navigateToBed, hasBedroom } = await import('../../src/npc/sleep/navigate.ts');

    assignBedroom('npc-bed-nav', { x: 15, y: 25 });
    const result = navigateToBed('npc-bed-nav');

    expect(result.navigated).toBe(true);
    expect(result.destination!.x).toBe(15);
    expect(result.destination!.y).toBe(25);
    expect(hasBedroom('npc-bed-nav')).toBe(true);
  });

  it('should return no destination without bedroom', async () => {
    const { navigateToBed } = await import('../../src/npc/sleep/navigate.ts');

    const result = navigateToBed('npc-no-bed-nav');
    expect(result.navigated).toBe(false);
    expect(result.reason).toBe('no_bedroom_assigned');
    expect(result.destination).toBeNull();
  });

  it('should check if NPC has bedroom', async () => {
    const { assignBedroom, getBedroom } = await import('../../src/npc/sleep/assign.ts');
    const { hasBedroom } = await import('../../src/npc/sleep/navigate.ts');

    expect(hasBedroom('npc-no')).toBe(false);
    assignBedroom('npc-yes', { x: 0, y: 0 });
    expect(hasBedroom('npc-yes')).toBe(true);
  });
});
