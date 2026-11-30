// GAME-NPC-FACTION-R003 / R004 — Faction relationship and conflict
import { describe, it, expect, afterEach } from 'vitest';
import { clearAllRelationships } from '../../src/npc/faction/relationship';
import { clearAllConflicts } from '../../src/npc/faction/conflict';

describe('GAME-NPC-FACTION-R003 — Faction relationships', () => {
  afterEach(() => {
    clearAllRelationships();
    clearAllConflicts();
  });

  it('should return ally relationship for same faction', async () => {
    const { checkFactionRelationship } =
      await import('../../src/npc/faction/relationship.ts');

    const result = checkFactionRelationship('faction-same', 'faction-same');
    expect(result.status).toBe('ally');
    expect(result.relationScore).toBe(100);
  });

  it('should default to neutral relationship', async () => {
    const { checkFactionRelationship } =
      await import('../../src/npc/faction/relationship.ts');

    const result = checkFactionRelationship('faction-a', 'faction-b');
    expect(result.status).toBe('neutral');
    expect(result.relationScore).toBe(0);
  });

  it('should cache and return the same relationship on second call', async () => {
    const { checkFactionRelationship } =
      await import('../../src/npc/faction/relationship.ts');

    const r1 = checkFactionRelationship('fc-a', 'fc-b');
    const r2 = checkFactionRelationship('fc-a', 'fc-b');
    expect(r1.status).toBe(r2.status);
  });

  it('should set faction relationship status and score', async () => {
    const { checkFactionRelationship, setFactionRelationship } =
      await import('../../src/npc/faction/relationship.ts');

    setFactionRelationship('rel-a', 'rel-b', 'friendly', 40);
    const result = checkFactionRelationship('rel-a', 'rel-b');
    expect(result.status).toBe('friendly');
    expect(result.relationScore).toBe(40);
  });

  it('should clamp relation score to -100 to 100', async () => {
    const { setFactionRelationship, checkFactionRelationship } =
      await import('../../src/npc/faction/relationship.ts');

    setFactionRelationship('clamp-a', 'clamp-b', 'hostile', 200);
    const r = checkFactionRelationship('clamp-a', 'clamp-b');
    expect(r.relationScore).toBe(100);

    setFactionRelationship('clamp-c', 'clamp-d', 'hostile', -200);
    const r2 = checkFactionRelationship('clamp-c', 'clamp-d');
    expect(r2.relationScore).toBe(-100);
  });

  it('should check hostile relationship', async () => {
    const { setFactionRelationship, isHostileRelation } =
      await import('../../src/npc/faction/relationship.ts');

    setFactionRelationship('h-a', 'h-b', 'hostile', -60);
    expect(isHostileRelation('h-a', 'h-b')).toBe(true);

    setFactionRelationship('h-c', 'h-d', 'neutral', -20);
    expect(isHostileRelation('h-c', 'h-d')).toBe(false);
  });

  it('should check friendly relationship', async () => {
    const { setFactionRelationship, isFriendlyRelation } =
      await import('../../src/npc/faction/relationship.ts');

    setFactionRelationship('f-a', 'f-b', 'friendly', 40);
    expect(isFriendlyRelation('f-a', 'f-b')).toBe(true);

    setFactionRelationship('f-c', 'f-d', 'ally', 80);
    expect(isFriendlyRelation('f-c', 'f-d')).toBe(true);

    setFactionRelationship('f-e', 'f-f', 'neutral', 0);
    expect(isFriendlyRelation('f-e', 'f-f')).toBe(false);
  });

  it('should get all relationships', async () => {
    const { setFactionRelationship, getAllRelationships } =
      await import('../../src/npc/faction/relationship.ts');

    setFactionRelationship('all-a', 'all-b', 'friendly', 30);
    setFactionRelationship('all-c', 'all-d', 'hostile', -50);
    const all = getAllRelationships();
    expect(all).toHaveLength(2);
  });
});

describe('GAME-NPC-FACTION-R004 — Faction conflicts', () => {
  afterEach(() => {
    clearAllRelationships();
    clearAllConflicts();
  });

  it('should execute a conflict and reduce relation score', async () => {
    const { setFactionRelationship } = await import('../../src/npc/faction/relationship.ts');
    const { executeFactionConflict, getActiveConflicts } =
      await import('../../src/npc/faction/conflict.ts');

    setFactionRelationship('conf-a', 'conf-b', 'neutral', 0);
    const conflict = executeFactionConflict('conf-a', 'conf-b');

    expect(conflict.factionA).toBe('conf-a');
    expect(conflict.factionB).toBe('conf-b');
    expect(conflict.resolved).toBe(false);
    expect(conflict.scoreChange).toBe(-20);
  });

  it('should mark relationship as hostile when score < -50', async () => {
    const { setFactionRelationship, checkFactionRelationship } =
      await import('../../src/npc/faction/relationship.ts');
    const { executeFactionConflict } =
      await import('../../src/npc/faction/conflict.ts');

    setFactionRelationship('host-a', 'host-b', 'neutral', -40);
    executeFactionConflict('host-a', 'host-b');
    const rel = checkFactionRelationship('host-a', 'host-b');
    expect(rel.status).toBe('hostile');
  });

  it('should mark relationship as neutral when score < 0 but >= -50', async () => {
    const { setFactionRelationship, checkFactionRelationship } =
      await import('../../src/npc/faction/relationship.ts');
    const { executeFactionConflict } =
      await import('../../src/npc/faction/conflict.ts');

    setFactionRelationship('neut-a', 'neut-b', 'neutral', -20);
    executeFactionConflict('neut-a', 'neut-b');
    const rel = checkFactionRelationship('neut-a', 'neut-b');
    expect(rel.status).toBe('neutral');
  });

  it('should get a conflict by id', async () => {
    const { executeFactionConflict, getConflict, getActiveConflicts } =
      await import('../../src/npc/faction/conflict.ts');
    const { setFactionRelationship } = await import('../../src/npc/faction/relationship.ts');

    setFactionRelationship('gc-a', 'gc-b', 'neutral', 0);
    const conflict = executeFactionConflict('gc-a', 'gc-b');
    const fetched = getConflict(conflict.conflictId);
    expect(fetched).toBeDefined();
    expect(fetched!.conflictId).toBe(conflict.conflictId);
  });

  it('should return active conflicts', async () => {
    const { executeFactionConflict, getActiveConflicts } =
      await import('../../src/npc/faction/conflict.ts');
    const { setFactionRelationship } = await import('../../src/npc/faction/relationship.ts');

    setFactionRelationship('ac-a', 'ac-b', 'neutral', 0);
    executeFactionConflict('ac-a', 'ac-b');
    expect(getActiveConflicts()).toHaveLength(1);
  });

  it('should resolve a conflict', async () => {
    const { executeFactionConflict, getActiveConflicts, resolveConflict } =
      await import('../../src/npc/faction/conflict.ts');
    const { setFactionRelationship } = await import('../../src/npc/faction/relationship.ts');

    setFactionRelationship('rc-a', 'rc-b', 'neutral', 0);
    const conflict = executeFactionConflict('rc-a', 'rc-b');
    resolveConflict(conflict.conflictId);
    expect(getActiveConflicts()).toHaveLength(0);
  });

  it('should return false when resolving a non-existent conflict', async () => {
    const { resolveConflict } = await import('../../src/npc/faction/conflict.ts');
    expect(resolveConflict('nonexistent')).toBe(false);
  });
});
