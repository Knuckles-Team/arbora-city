// GAME-NPC-FACTION-R005 — Faction join and leave
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-FACTION-R005 — Player faction join/leave', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should join a faction successfully', async () => {
    const { defineFaction, removeFaction } = await import('../../src/npc/faction/define.ts');
    const { joinFaction, getNpcFaction } =
      await import('../../src/npc/faction/join.ts');

    const faction = defineFaction('Knights', 'Defenders of the realm', []);
    const result = joinFaction('player-1', faction.id);

    expect(result.success).toBe(true);
    expect(result.message).toContain(faction.name);
    removeFaction(faction.id);
  });

  it('should fail to join a non-existent faction', async () => {
    const { joinFaction } = await import('../../src/npc/faction/join.ts');

    const result = joinFaction('player-1', 'nonexistent-faction');
    expect(result.success).toBe(false);
    expect(result.message).toContain('does not exist');
  });

  it('should fail to join if already in a faction', async () => {
    const { defineFaction, removeFaction } = await import('../../src/npc/faction/define.ts');
    const { assignNpcToFaction } = await import('../../src/npc/faction/assign.ts');
    const { joinFaction } = await import('../../src/npc/faction/join.ts');

    const factionA = defineFaction('Faction A', 'A', []);
    assignNpcToFaction('player-joined', factionA.id);

    const factionB = defineFaction('Faction B', 'B', []);
    const result = joinFaction('player-joined', factionB.id);

    expect(result.success).toBe(false);
    expect(result.message).toContain('Already in faction');
    removeFaction(factionA.id);
    removeFaction(factionB.id);
  });

  it('should return success message with faction name', async () => {
    const { defineFaction, removeFaction } = await import('../../src/npc/faction/define.ts');
    const { joinFaction } = await import('../../src/npc/faction/join.ts');

    const faction = defineFaction('Guard', 'City guards', []);
    const result = joinFaction('player-guard', faction.id);
    expect(result.success).toBe(true);
    expect(result.message).toContain('Guard');
    removeFaction(faction.id);
  });

  it('should leave a faction', async () => {
    const { defineFaction, removeFaction } = await import('../../src/npc/faction/define.ts');
    const { assignNpcToFaction, getNpcFaction } =
      await import('../../src/npc/faction/assign.ts');
    const { leaveFaction } = await import('../../src/npc/faction/join.ts');

    const faction = defineFaction('Leaver', 'A faction', []);
    assignNpcToFaction('player-leave', faction.id);

    const result = leaveFaction('player-leave');
    expect(result.success).toBe(true);
    expect(result.message).toContain('Leaver');

    // After leaving, the NPC should no longer be in the faction
    expect(getNpcFaction('player-leave')).toBeUndefined();
    removeFaction(faction.id);
  });

  it('should fail to leave if not in a faction', async () => {
    const { leaveFaction } = await import('../../src/npc/faction/join.ts');

    const result = leaveFaction('player-not-in');
    expect(result.success).toBe(false);
    expect(result.message).toBe('Not in a faction');
  });
});
