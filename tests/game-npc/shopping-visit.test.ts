import { describe, it, expect, beforeEach } from 'vitest';
import { visitShop, getVisit, getAllVisits, getActiveSession, completeVisit, abortVisit, clearShoppingVisits } from '../../src/npc/shopping/visit';

describe('GAME-NPC-SHOPPING-R001 — visitShop', () => {
  beforeEach(() => {
    clearShoppingVisits();
  });

  it('should create a shop visit for an NPC', () => {
    const visit = visitShop('npc-1', 'shop-general', 100);
    expect(visit.npcId).toBe('npc-1');
    expect(visit.shopId).toBe('shop-general');
    expect(visit.completed).toBe(false);
    expect(visit.itemsBrowsed).toBe(0);
    expect(visit.itemsBought).toBe(0);
    expect(visit.sessionId).toMatch(/^visit-/);
  });

  it('should create distinct visits with different NPCs', () => {
    const v1 = visitShop('npc-a', 'shop-food', 50);
    const v2 = visitShop('npc-b', 'shop-weapon', 200);
    expect(v1.sessionId).not.toBe(v2.sessionId);
    expect(v1.npcId).toBe('npc-a');
    expect(v2.npcId).toBe('npc-b');
  });

  it('should create a shopping session alongside the visit', () => {
    visitShop('npc-2', 'shop-general', 75);
    const session = getActiveSession('npc-2');
    expect(session).toBeDefined();
    expect(session!.npcId).toBe('npc-2');
    expect(session!.budget).toBe(75);
    expect(session!.state).toBe('browsing');
    expect(session!.items.length).toBe(0);
  });
});

describe('GAME-NPC-SHOPPING-R001 — getVisit', () => {
  beforeEach(() => {
    clearShoppingVisits();
  });

  it('should retrieve an existing visit by sessionId', () => {
    visitShop('npc-3', 'shop-alcohol', 60);
    const visit = getVisit('visit-1');
    expect(visit).toBeDefined();
    expect(visit!.npcId).toBe('npc-3');
    expect(visit!.shopId).toBe('shop-alcohol');
  });

  it('should return undefined for non-existent sessionId', () => {
    expect(getVisit('visit-999')).toBeUndefined();
  });
});

describe('GAME-NPC-SHOPPING-R001 — getAllVisits', () => {
  beforeEach(() => {
    clearShoppingVisits();
  });

  it('should return all visited shops', () => {
    visitShop('npc-a', 'shop-food', 30);
    visitShop('npc-b', 'shop-general', 80);
    visitShop('npc-c', 'shop-clothing', 45);
    const allVisits = getAllVisits();
    expect(allVisits).toHaveLength(3);
  });

  it('should return an empty array when no visits exist', () => {
    expect(getAllVisits()).toHaveLength(0);
  });
});

describe('GAME-NPC-SHOPPING-R001 — getActiveSession', () => {
  beforeEach(() => {
    clearShoppingVisits();
  });

  it('should return undefined for NPC without active session', () => {
    expect(getActiveSession('npc-no-session')).toBeUndefined();
  });

  it('should return the session for an NPC who visited a shop', () => {
    visitShop('npc-x', 'shop-general', 100);
    const session = getActiveSession('npc-x');
    expect(session).toBeDefined();
    expect(session!.state).toBe('browsing');
  });
});

describe('GAME-NPC-SHOPPING-R001 — completeVisit', () => {
  beforeEach(() => {
    clearShoppingVisits();
  });

  it('should mark a visit as completed', () => {
    visitShop('npc-1', 'shop-general', 100);
    const completed = completeVisit('visit-1');
    expect(completed).toBe(true);
    const visit = getVisit('visit-1');
    expect(visit!.completed).toBe(true);
  });

  it('should remove the active session after completion', () => {
    visitShop('npc-1', 'shop-general', 100);
    completeVisit('visit-1');
    expect(getActiveSession('npc-1')).toBeUndefined();
  });

  it('should return false for non-existent visit', () => {
    const completed = completeVisit('visit-nonexistent');
    expect(completed).toBe(false);
  });
});

describe('GAME-NPC-SHOPPING-R001 — abortVisit', () => {
  beforeEach(() => {
    clearShoppingVisits();
  });

  it('should remove a visit', () => {
    const visit = visitShop('npc-2', 'shop-food', 50);
    const removed = abortVisit(visit.sessionId);
    expect(removed).toBe(true);
  });

  it('should return false for non-existent visit', () => {
    const removed = abortVisit('visit-999');
    expect(removed).toBe(false);
  });
});

describe('GAME-NPC-SHOPPING-R001 — visit counter', () => {
  beforeEach(() => {
    clearShoppingVisits();
  });

  it('should increment visit IDs sequentially', () => {
    const v1 = visitShop('npc-10', 'shop-general', 50);
    const v2 = visitShop('npc-11', 'shop-food', 60);
    expect(v1.sessionId).toBe('visit-1');
    expect(v2.sessionId).toBe('visit-2');
  });
});
