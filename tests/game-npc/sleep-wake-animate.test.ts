// GAME-NPC-SLEEP-R003 / R004 — Sleep animation and wake
import { describe, it, expect, afterEach, afterAll } from 'vitest';
import {
  playSleepAnimation,
  isPlayingAnimation,
  clearAnimation,
  clearAllAnimations,
} from '../../src/npc/sleep/animate';
import {
  initiateSleep,
  getSleepState,
  isSleeping,
  allSleeping,
  clearAllSleepStates,
} from '../../src/npc/sleep/sleep';
import { wakeNpc, isAwake } from '../../src/npc/sleep/wake';

afterAll(() => {
  clearAllAnimations();
  clearAllSleepStates();
});

describe('GAME-NPC-SLEEP-R003 — Sleep animation', () => {
  afterEach(() => {
    clearAllAnimations();
    clearAllSleepStates();
  });

  it('should play sleep animation', () => {
    const state = playSleepAnimation('npc-anim');
    expect(state.npcId).toBe('npc-anim');
    expect(state.animationId).toBe('sleep_bed');
    expect(state.playing).toBe(true);

    expect(isPlayingAnimation('npc-anim')).toBe(true);
    clearAnimation('npc-anim');
  });

  it('should stop animation', () => {
    playSleepAnimation('npc-stop');
    clearAnimation('npc-stop');
    expect(isPlayingAnimation('npc-stop')).toBe(false);
  });

  it('should return false for non-playing animation', () => {
    expect(isPlayingAnimation('npc-no-anim')).toBe(false);
  });

  it('should clear animation', () => {
    playSleepAnimation('npc-clear');
    clearAnimation('npc-clear');
    expect(isPlayingAnimation('npc-clear')).toBe(false);
  });

  it('should clear all animations', () => {
    playSleepAnimation('npc-a');
    playSleepAnimation('npc-b');
    clearAllAnimations();
    expect(isPlayingAnimation('npc-a')).toBe(false);
    expect(isPlayingAnimation('npc-b')).toBe(false);
  });
});

describe('GAME-NPC-SLEEP-R004 — Wake NPC', () => {
  afterEach(() => {
    clearAllSleepStates();
    clearAllAnimations();
  });

  it('should wake an NPC', () => {
    initiateSleep('npc-wake', 0, 0, 80);
    const result = wakeNpc('npc-wake');

    expect(result.wasSleeping).toBe(true);
    expect(isAwake('npc-wake')).toBe(true);
  });

  it('should return false for already awake NPC', () => {
    const result = wakeNpc('npc-awake');
    expect(result.wasSleeping).toBe(false);
    expect(isAwake('npc-awake')).toBe(true);
  });

  it('should reduce tiredness on wake', () => {
    initiateSleep('npc-tired', 0, 0, 90);
    wakeNpc('npc-tired');
    // tiredness should be reduced by 60: 90 - 60 = 30
    const state = getSleepState('npc-tired');
    expect(state!.tiredness).toBe(30);
  });

  it('should not go below 0 tiredness', () => {
    initiateSleep('npc-low', 0, 0, 20);
    wakeNpc('npc-low');
    const state = getSleepState('npc-low');
    expect(state!.tiredness).toBe(0);
  });

  it('should update lastWakeTime', () => {
    initiateSleep('npc-wake-time', 0, 0, 50);
    wakeNpc('npc-wake-time');
    const state = getSleepState('npc-wake-time');
    expect(state!.lastWakeTime).toBeGreaterThan(0);
  });

  it('should stop animation on wake', () => {
    initiateSleep('npc-anim-wake', 0, 0, 50);
    playSleepAnimation('npc-anim-wake');
    wakeNpc('npc-anim-wake');
    expect(isPlayingAnimation('npc-anim-wake')).toBe(false);
    clearAnimation('npc-anim-wake');
  });
});
