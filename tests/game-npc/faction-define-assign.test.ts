// GAME-NPC-FACTION-R001 / R002 — Faction definition and NPC assignment
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-FACTION-R001 — Faction definition', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should define a faction and return it', async () => {
    const { defineFaction, getFaction, removeFaction } =
      await import('../../src/npc/faction/define.ts');

    const faction = defineFaction('Guards', 'City guards', ['protect citizens'], '#4a90d9');
    expect(faction.name).toBe('Guards');
    expect(faction.description).toBe('City guards');
    expect(faction.goals).toEqual(['protect citizens']);
    expect(faction.color).toBe('#4a90d9');
    expect(faction.active).toBe(true);
    expect(faction.members).toEqual([]);

    const fetched = getFaction(faction.id);
    expect(fetched!.id).toBe(faction.id);
    removeFaction(faction.id);
  });

  it('should use default color when not provided', async () => {
    const { defineFaction, getFaction, removeFaction } =
      await import('../../src/npc/faction/define.ts');

    const faction = defineFaction('Civilians', 'Regular folk', []);
    expect(faction.color).toBe('#808080');
    removeFaction(faction.id);
  });

  it('should return undefined for a non-existent faction', async () => {
    const { getFaction } = await import('../../src/npc/faction/define.ts');
    expect(getFaction('fake-id')).toBeUndefined();
  });

  it('should list all active factions', async () => {
    const { defineFaction, getAllFactions, disableFaction, removeFaction } =
      await import('../../src/npc/faction/define.ts');

    defineFaction('Faction A', 'A', []);
    defineFaction('Faction B', 'B', []);
    const all = getAllFactions();
    expect(all).toHaveLength(2);
    disableFaction(all[0].id);
    const remaining = getAllFactions();
    expect(remaining).toHaveLength(1);
    removeFaction(remaining[0].id);
  });

  it('should remove a faction', async () => {
    const { defineFaction, getFaction, removeFaction } =
      await import('../../src/npc/faction/define.ts');

    const faction = defineFaction('Remove Me', 'Will be removed', []);
    expect(removeFaction(faction.id)).toBe(true);
    expect(getFaction(faction.id)).toBeUndefined();
  });

  it('should return false when removing a non-existent faction', async () => {
    const { removeFaction } = await import('../../src/npc/faction/define.ts');
    expect(removeFaction('nope')).toBe(false);
  });

  it('should add and remove members', async () => {
    const { defineFaction, addMember, removeMember, removeFaction } =
      await import('../../src/npc/faction/define.ts');

    const faction = defineFaction('Team', 'A team', []);
    expect(addMember(faction.id, 'npc-1')).toBe(true);
    expect(addMember(faction.id, 'npc-2')).toBe(true);
    expect(addMember(faction.id, 'npc-1')).toBe(false); // duplicate
    expect(removeMember(faction.id, 'npc-1')).toBe(true);
    expect(removeMember(faction.id, 'npc-99')).toBe(false);
    removeFaction(faction.id);
  });

  it('should disable a faction', async () => {
    const { defineFaction, disableFaction, getAllFactions, removeFaction } =
      await import('../../src/npc/faction/define.ts');

    const faction = defineFaction('Disabled', 'Gone', []);
    disableFaction(faction.id);
    expect(getAllFactions()).toHaveLength(0);
  });

  it('should return false adding/removing members from non-existent faction', async () => {
    const { addMember, removeMember } = await import('../../src/npc/faction/define.ts');
    expect(addMember('ghost', 'npc-1')).toBe(false);
    expect(removeMember('ghost', 'npc-1')).toBe(false);
  });
});

describe('GAME-NPC-FACTION-R002 — NPC faction assignment', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should assign an NPC to a faction', async () => {
    const { defineFaction, removeFaction } = await import('../../src/npc/faction/define.ts');
    const { assignNpcToFaction, getNpcFaction } =
      await import('../../src/npc/faction/assign.ts');

    const faction = defineFaction('Guard', 'Fighting crime', []);
    const assignment = assignNpcToFaction('npc-1', faction.id);

    expect(assignment.npcId).toBe('npc-1');
    expect(assignment.factionId).toBe(faction.id);

    const fetched = getNpcFaction('npc-1');
    expect(fetched!.factionId).toBe(faction.id);
    removeFaction(faction.id);
  });

  it('should throw when assigning to a non-existent faction', async () => {
    const { assignNpcToFaction } = await import('../../src/npc/faction/assign.ts');
    expect(() => assignNpcToFaction('npc-x', 'fake-faction')).toThrow('not found');
  });

  it('should remove an NPC from a faction', async () => {
    const { defineFaction, removeFaction } = await import('../../src/npc/faction/define.ts');
    const { assignNpcToFaction, removeNpcFromFaction, getNpcFaction } =
      await import('../../src/npc/faction/assign.ts');

    const faction = defineFaction('Team', 'A', []);
    assignNpcToFaction('npc-rem', faction.id);
    removeNpcFromFaction('npc-rem');
    expect(getNpcFaction('npc-rem')).toBeUndefined();
    removeFaction(faction.id);
  });

  it('should list all assignments', async () => {
    const { defineFaction, removeFaction } = await import('../../src/npc/faction/define.ts');
    const { assignNpcToFaction, getAllAssignments } =
      await import('../../src/npc/faction/assign.ts');

    const faction = defineFaction('Team A', 'A', []);
    assignNpcToFaction('npc-a', faction.id);
    assignNpcToFaction('npc-b', faction.id);
    const assignments = getAllAssignments();
    expect(assignments).toHaveLength(2);
    removeFaction(faction.id);
  });

  it('should get members of a faction', async () => {
    const { defineFaction, removeFaction } = await import('../../src/npc/faction/define.ts');
    const { assignNpcToFaction, getMembersOfFaction } =
      await import('../../src/npc/faction/assign.ts');

    const faction = defineFaction('Team Members', 'B', []);
    assignNpcToFaction('member-1', faction.id);
    assignNpcToFaction('member-2', faction.id);
    assignNpcToFaction('not-in-team', faction.id);

    const members = getMembersOfFaction(faction.id);
    expect(members).toContain('member-1');
    expect(members).toContain('member-2');
    removeFaction(faction.id);
  });
});
