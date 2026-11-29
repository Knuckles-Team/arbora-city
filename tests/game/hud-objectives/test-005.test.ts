// Test for GAME-HUD-OBJECTIVES-R005: Reorder objectives
// GAME-HUD-OBJECTIVES-R005

import { reorderObjectives, getOrdering } from '../../../src/game/hud/objectives/reorder';
import { type Objective } from '../../../src/game/hud/types';

describe('GAME-HUD-OBJECTIVES-R005: Reorder objectives', () => {
  it('reorders objectives by order property', () => {
    const objectives: Objective[] = [
      { id: '2', text: 'Second', type: 'default', progress: 0, complete: false, order: 1 },
      { id: '1', text: 'First', type: 'default', progress: 0, complete: false, order: 0 },
      { id: '3', text: 'Third', type: 'default', progress: 0, complete: false, order: 2 },
    ];
    const result = reorderObjectives(objectives, 'up');
    expect(result[0].id).toBe('2');
  });

  it('returns ordering for all objectives', () => {
    const objectives: Objective[] = [
      { id: '1', text: 'A', type: 'default', progress: 0, complete: false, order: 0 },
      { id: '2', text: 'B', type: 'default', progress: 0, complete: false, order: 1 },
    ];
    const ordering = getOrdering(objectives);
    expect(ordering).toHaveLength(2);
    expect(ordering[0].id).toBe('1');
    expect(ordering[0].order).toBe(0);
  });
});
