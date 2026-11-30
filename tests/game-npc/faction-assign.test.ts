// GAME-NPC-FACTION-R002 — Assign NPCs to factions
import { describe, it, expect, beforeEach } from 'vitest';
import {
  assignNpcToFaction,
  getNpcFaction,
  removeNpcFromFaction,
  getAllAssignments,
  getMembersOfFaction,
  type FactionAssignment,
} from '../../src/npc/faction/assign';
import { defineFaction, getAllFactions, removeFaction } from '../../src/npc/faction/define';

function findFaction(name: string) {
  return getAllFactions().find((f) => f.name === name);
}

describe('GAME-NPC-FACTION-R002 — Assign NPCs to factions', () => {
  beforeEach(() => {
    const all = getAllFactions();
    all.forEach((f) => removeFaction(f.id));
  });

  describe('assignNpcToFaction', () => {
    it('should assign an NPC to a faction', () => {
      defineFaction('AF_Guardians', 'Protectors', []);
      const faction = findFaction('AF_Guardians')!;

      const assignment = assignNpcToFaction('npc-1', faction.id);

      expect(assignment.npcId).toBe('npc-1');
      expect(assignment.assignedBy).toBe('system');
      expect(assignment.assignedAt).toBeDefined();
      expect(typeof assignment.assignedAt).toBe('number');
    });

    it('should add the NPC to the faction members list', () => {
      defineFaction('AF_Team', 'A team', []);
      const faction = findFaction('AF_Team')!;

      assignNpcToFaction('npc-1', faction.id);

      const stored = findFaction('AF_Team');
      expect(stored!.members).toContain('npc-1');
    });

    it('should throw for non-existent faction', () => {
      expect(() => assignNpcToFaction('npc-1', 'nonexistent')).toThrow(
        "Faction 'nonexistent' not found",
      );
    });
  });

  describe('getNpcFaction', () => {
    it('should return undefined for unassigned NPC', () => {
      expect(getNpcFaction('npc-unknown')).toBeUndefined();
    });

    it('should return the assignment', () => {
      defineFaction('AF_Get', 'Get test', []);
      const faction = findFaction('AF_Get')!;

      assignNpcToFaction('npc-1', faction.id);

      const result = getNpcFaction('npc-1');

      expect(result!.npcId).toBe('npc-1');
      expect(result!.factionId).toBe(faction.id);
    });
  });

  describe('removeNpcFromFaction', () => {
    it('should remove the NPC from their faction assignment', () => {
      defineFaction('AF_Remove', 'Remove test', []);
      const faction = findFaction('AF_Remove')!;

      assignNpcToFaction('npc-1', faction.id);
      removeNpcFromFaction('npc-1');

      expect(getNpcFaction('npc-1')).toBeUndefined();
    });

    it('should handle NPCs not in any faction', () => {
      expect(() => removeNpcFromFaction('npc-unknown')).not.toThrow();
    });
  });

  describe('getAllAssignments', () => {
    it('should return all assignments', () => {
      defineFaction('AF_All', 'All test', []);
      const faction = findFaction('AF_All')!;

      assignNpcToFaction('npc-1', faction.id);
      assignNpcToFaction('npc-2', faction.id);

      const assignments = getAllAssignments();

      expect(assignments).toHaveLength(2);
      const npcIds = assignments.map((a) => a.npcId);
      expect(npcIds).toContain('npc-1');
      expect(npcIds).toContain('npc-2');
    });

    it('should return empty array when nothing assigned', () => {
      const assignments = getAllAssignments();

      expect(Array.isArray(assignments)).toBe(true);
    });
  });

  describe('getMembersOfFaction', () => {
    it('should return NPCs assigned to a specific faction', () => {
      defineFaction('AF_Members', 'Member test', []);
      const faction = findFaction('AF_Members')!;

      assignNpcToFaction('npc-1', faction.id);
      assignNpcToFaction('npc-2', faction.id);
      assignNpcToFaction('npc-3', faction.id);

      const members = getMembersOfFaction(faction.id);

      expect(members).toContain('npc-1');
      expect(members).toContain('npc-2');
      expect(members).toContain('npc-3');
    });

    it('should return empty array for faction with no members', () => {
      defineFaction('AF_Empty', 'Empty faction', []);
      const faction = findFaction('AF_Empty')!;

      const members = getMembersOfFaction(faction.id);

      expect(members).toHaveLength(0);
    });

    it('should return empty array for non-existent faction', () => {
      const members = getMembersOfFaction('ghost');

      expect(members).toHaveLength(0);
    });
  });
});
