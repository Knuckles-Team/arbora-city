// Test for GAME-HUD-OBJECTIVES-R004: Mark objective complete
// GAME-HUD-OBJECTIVES-R004

import {
  markObjectiveComplete,
  markObjectiveIncomplete,
  areAllObjectivesComplete,
  findNextObjective,
} from '../../../src/game/hud/objectives/complete';
import { type Objective } from '../../../src/game/hud/types';

describe('GAME-HUD-OBJECTIVES-R004: Mark objective complete', () => {
  it('marks an objective as complete', () => {
    const objective: Objective = {
      id: '1',
      text: 'Test',
      type: 'default',
      progress: 0.5,
      complete: false,
      order: 0,
    };
    const completed = markObjectiveComplete(objective);
    expect(completed.complete).toBe(true);
  });

  it('marks an objective as incomplete', () => {
    const objective: Objective = {
      id: '1',
      text: 'Test',
      type: 'default',
      progress: 1,
      complete: true,
      order: 0,
    };
    const incomplete = markObjectiveIncomplete(objective);
    expect(incomplete.complete).toBe(false);
    expect(incomplete.progress).toBe(0);
  });

  it('returns true when all objectives are complete', () => {
    const objectives: Objective[] = [
      { id: '1', text: 'A', type: 'default', progress: 1, complete: true, order: 0 },
      { id: '2', text: 'B', type: 'default', progress: 1, complete: true, order: 1 },
    ];
    expect(areAllObjectivesComplete(objectives)).toBe(true);
  });

  it('returns false when some objectives are incomplete', () => {
    const objectives: Objective[] = [
      { id: '1', text: 'A', type: 'default', progress: 1, complete: true, order: 0 },
      { id: '2', text: 'B', type: 'default', progress: 0, complete: false, order: 1 },
    ];
    expect(areAllObjectivesComplete(objectives)).toBe(false);
  });

  it('finds next active objective', () => {
    const objectives: Objective[] = [
      { id: '1', text: 'Done', type: 'default', progress: 1, complete: true, order: 0 },
      { id: '2', text: 'Next', type: 'default', progress: 0, complete: false, order: 1 },
    ];
    const next = findNextObjective(objectives);
    expect(next?.id).toBe('2');
  });
});
