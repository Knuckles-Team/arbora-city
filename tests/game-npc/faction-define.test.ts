// GAME-NPC-FACTION-R001 — Define factions
import { describe, it, expect, beforeEach } from 'vitest';
import {
  defineFaction,
  getFaction,
  getAllFactions,
  removeFaction,
  addMember,
  removeMember,
  disableFaction,
  type Faction,
} from '../../src/npc/faction/define';

describe('GAME-NPC-FACTION-R001 — Define factions', () => {
  beforeEach(() => {
    // Can't reset internal state directly, but tests should be
    // idempotent or work with existing state.
  });

  describe('defineFaction', () => {
    it('should create a faction with auto-generated ID', () => {
      const faction = defineFaction('Guardians', 'Protect the city', ['peace'], '#00ff00');

      expect(faction.id).toMatch(/^faction-\d+$/);
      expect(faction.name).toBe('Guardians');
      expect(faction.description).toBe('Protect the city');
      expect(faction.members).toEqual([]);
      expect(faction.goals).toEqual(['peace']);
      expect(faction.color).toBe('#00ff00');
      expect(faction.active).toBe(true);
    });

    it('should use default color when not specified', () => {
      const faction = defineFaction('Outcasts', 'Outsiders', ['survive']);

      expect(faction.color).toBe('#808080');
    });

    it('should auto-increment IDs', () => {
      const f1 = defineFaction('First', 'First one', []);
      const f2 = defineFaction('Second', 'Second one', []);

      expect(f1.id).toMatch(/^faction-\d+$/);
      expect(f2.id).toMatch(/^faction-\d+$/);
      expect(f2.id).not.toBe(f1.id);
    });

    it('should store the faction internally', () => {
      const faction = defineFaction('StoreTest', 'Testing', []);
      const stored = getFaction(faction.id);

      expect(stored).toBeDefined();
      expect(stored!.name).toBe('StoreTest');
    });
  });

  describe('getFaction', () => {
    it('should return the faction by ID', () => {
      const faction = defineFaction('Retrieve', 'Retrieval test', []);
      const found = getFaction(faction.id);

      expect(found).toBeDefined();
      expect(found!.name).toBe('Retrieve');
    });

    it('should return undefined for unknown ID', () => {
      expect(getFaction('unknown')).toBeUndefined();
    });
  });

  describe('getAllFactions', () => {
    it('should return only active factions', () => {
      const f1 = defineFaction('ActiveOne', 'Active', []);
      defineFaction('ActiveTwo', 'Active', []);

      disableFaction(f1.id);

      const all = getAllFactions();
      const ids = all.map((f) => f.id);

      expect(ids).not.toContain(f1.id);
      // Other active faction should be present
      const otherId = all.find((f) => f.id !== f1.id)?.id;
      expect(otherId).toBeDefined();
    });

    it('should return all active factions when none disabled', () => {
      const countBefore = getAllFactions().length;
      defineFaction('NewFaction', 'New', []);

      expect(getAllFactions().length).toBe(countBefore + 1);
    });
  });

  describe('removeFaction', () => {
    it('should remove an active faction', () => {
      const faction = defineFaction('RemoveMe', 'Removing', []);
      const result = removeFaction(faction.id);

      expect(result).toBe(true);
      expect(getFaction(faction.id)).toBeUndefined();
    });

    it('should return false for non-existent faction', () => {
      expect(removeFaction('ghost-faction')).toBe(false);
    });
  });

  describe('addMember', () => {
    it('should add a member to a faction', () => {
      const faction = defineFaction('Members', 'Member test', []);
      const result = addMember(faction.id, 'player-1');

      expect(result).toBe(true);
      const stored = getFaction(faction.id);
      expect(stored!.members).toContain('player-1');
    });

    it('should not add duplicate members', () => {
      const faction = defineFaction('Dups', 'Duplicate test', []);

      addMember(faction.id, 'player-1');
      const result2 = addMember(faction.id, 'player-1');

      expect(result2).toBe(false);
      expect(getFaction(faction.id)!.members).toHaveLength(1);
    });

    it('should return false for non-existent faction', () => {
      expect(addMember('ghost', 'player-1')).toBe(false);
    });

    it('should add to disabled faction (active check not enforced)', () => {
      const faction = defineFaction('Inactive', 'Inactive', []);
      disableFaction(faction.id);

      // addMember doesn't check active status — only checks faction existence
      // and duplicate members
      expect(addMember(faction.id, 'player-1')).toBe(true);
    });
  });

  describe('removeMember', () => {
    it('should remove a member from a faction', () => {
      const faction = defineFaction('RemoveMember', 'Remove member test', []);
      addMember(faction.id, 'player-1');
      addMember(faction.id, 'player-2');

      const result = removeMember(faction.id, 'player-1');

      expect(result).toBe(true);
      const stored = getFaction(faction.id);
      expect(stored!.members).toContain('player-2');
      expect(stored!.members).not.toContain('player-1');
    });

    it('should return false for non-existent faction', () => {
      expect(removeMember('ghost', 'player-1')).toBe(false);
    });

    it('should return false for non-existent member', () => {
      const faction = defineFaction('NoSuch', 'No such member', []);

      expect(removeMember(faction.id, 'nobody')).toBe(false);
    });
  });

  describe('disableFaction', () => {
    it('should disable an active faction', () => {
      const faction = defineFaction('DisableMe', 'Disabling', []);
      const result = disableFaction(faction.id);

      expect(result).toBe(true);
      expect(getFaction(faction.id)!.active).toBe(false);
    });

    it('should return false for non-existent faction', () => {
      expect(disableFaction('ghost')).toBe(false);
    });

    it('should remove from getAllFactions after disabling', () => {
      const f1 = defineFaction('KeepMe', 'Keep', []);
      const f2 = defineFaction('DropMe', 'Drop', []);

      disableFaction(f2.id);

      const all = getAllFactions();
      const ids = all.map((f) => f.id);

      expect(ids).toContain(f1.id);
      expect(ids).not.toContain(f2.id);
    });
  });
});
