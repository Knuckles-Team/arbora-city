// spec: CITY-NPC-R010.5
// spec: CITY-NPC-R010.4
// spec: CITY-NPC-R010.2
// spec: CITY-NPC-R010.1
// CITY-NPC-R010.1
// CITY-NPC-R010.2
// CITY-NPC-R010.3
// CITY-NPC-R010.4
// CITY-NPC-R010.5

import { describe, it, expect } from 'vitest';
import { commandFollow, getCommand, isFollowing, clearCommand } from '../../../src/game/npc/npc/follow/command.js';
import { setFollowDistance, getFollowDistance } from '../../../src/game/npc/npc/follow/distance.js';
import { stopFollowing } from '../../../src/game/npc/npc/follow/stop.js';
import { commandWait, isWaiting, cancelWait } from '../../../src/game/npc/npc/follow/wait.js';
import { orderStay, isStaying, getLocation, stopStaying } from '../../../src/game/npc/npc/follow/stay.js';

describe('CITY-NPC-R010.1 — Follow command', () => {
  it('should command NPC to follow', () => {
    commandFollow('npc-follow', 'target-1');
    expect(isFollowing('npc-follow')).toBe(true);
  });

  it('should get command', () => {
    commandFollow('npc-get', 'target-2');
    const cmd = getCommand('npc-get');
    expect(cmd?.mode).toBe('follow');
  });

  it('should clear command', () => {
    commandFollow('npc-clear', 'target-3');
    clearCommand('npc-clear');
    expect(isFollowing('npc-clear')).toBe(false);
  });
});

describe('CITY-NPC-R010.2 — Follow distance', () => {
  it('should set follow distance', () => {
    setFollowDistance('npc-dist', 5);
    expect(getFollowDistance('npc-dist')).toBe(5);
  });

  it('should default to 3', () => {
    expect(getFollowDistance('npc-default')).toBe(3);
  });

  it('should clamp to min/max', () => {
    setFollowDistance('npc-min', 0);
    setFollowDistance('npc-max', 100);
    expect(getFollowDistance('npc-min')).toBe(1);
    expect(getFollowDistance('npc-max')).toBe(15);
  });
});

describe('CITY-NPC-R010.3 — Stop following', () => {
  it('should stop following', () => {
    commandFollow('npc-stop', 'target-4');
    stopFollowing('npc-stop');
    expect(isFollowing('npc-stop')).toBe(false);
  });

  it('should return stop result', () => {
    commandFollow('npc-result', 'target-5');
    stopFollowing('npc-result', 'test_reason');
  });
});

describe('CITY-NPC-R010.4 — Wait command', () => {
  it('should command NPC to wait', () => {
    commandWait('npc-wait', 'next_order');
    expect(isWaiting('npc-wait')).toBe(true);
  });

  it('should cancel wait', () => {
    commandWait('npc-cancel-wait');
    cancelWait('npc-cancel-wait');
    expect(isWaiting('npc-cancel-wait')).toBe(false);
  });
});

describe('CITY-NPC-R010.5 — Stay at location', () => {
  it('should order NPC to stay', () => {
    orderStay('npc-stay', { x: 10, y: 20 });
    expect(isStaying('npc-stay')).toBe(true);
  });

  it('should get stay location', () => {
    orderStay('npc-loc', { x: 5, y: 15 });
    const loc = getLocation('npc-loc');
    expect(loc?.x).toBe(5);
    expect(loc?.y).toBe(15);
  });

  it('should stop staying', () => {
    orderStay('npc-stop-stay', { x: 0, y: 0 });
    stopStaying('npc-stop-stay');
    expect(isStaying('npc-stop-stay')).toBe(false);
  });
});
