// Test for GAME-HUD-OBJECTIVES-R002: Show objective progress
// GAME-HUD-OBJECTIVES-R002

import { renderObjectiveProgress, updateObjectiveProgress } from '../../../src/game/hud/objectives/progress';
import { type Objective } from '../../../src/game/hud/types';

describe('GAME-HUD-OBJECTIVES-R002: Show objective progress', () => {
  it('renders progress for partial objective', () => {
    const objective: Objective = {
      id: '1',
      text: 'Collect items',
      type: 'delivery',
      progress: 0.6,
      complete: false,
      order: 0,
    };
    const result = renderObjectiveProgress(objective);
    expect(result.value).toBe(0.6);
  });

  it('renders full progress for completed objective', () => {
    const objective: Objective = {
      id: '1',
      text: 'Done',
      type: 'default',
      progress: 1,
      complete: true,
      order: 0,
    };
    const result = renderObjectiveProgress(objective);
    expect(result.value).toBe(1.0);
    expect(result.bar).toBe('full');
  });

  it('updates objective progress', () => {
    const objective: Objective = {
      id: '1',
      text: 'Collect items',
      type: 'delivery',
      progress: 0.5,
      complete: false,
      order: 0,
    };
    const updated = updateObjectiveProgress(objective, 0.3);
    expect(updated.progress).toBeCloseTo(0.8);
    expect(updated.complete).toBe(false);
  });

  it('marks complete when progress reaches maximum', () => {
    const objective: Objective = {
      id: '1',
      text: 'Collect items',
      type: 'delivery',
      progress: 0.9,
      complete: false,
      order: 0,
    };
    const updated = updateObjectiveProgress(objective, 0.2);
    expect(updated.complete).toBe(true);
  });
});
