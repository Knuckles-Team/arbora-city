// Test for GAME-HUD-OBJECTIVES-R003: Show objective icon
// GAME-HUD-OBJECTIVES-R003

import { renderObjectiveIcon, getObjectiveIconColor, ObjectiveTypeIcons } from '../../../src/game/hud/objectives/icon';
import { type Objective } from '../../../src/game/hud/types';

describe('GAME-HUD-OBJECTIVES-R003: Show objective icon', () => {
  it('returns correct icon for combat type', () => {
    const objective: Objective = {
      id: '1',
      text: 'Defeat enemies',
      type: 'combat',
      progress: 0.5,
      complete: false,
      order: 0,
    };
    const icon = renderObjectiveIcon(objective);
    expect(icon).toBe(ObjectiveTypeIcons.combat);
  });

  it('returns checkmark for completed objective', () => {
    const objective: Objective = {
      id: '1',
      text: 'Done',
      type: 'default',
      progress: 1,
      complete: true,
      order: 0,
    };
    const icon = renderObjectiveIcon(objective);
    expect(icon).toBe('✓');
  });

  it('returns custom icon if provided', () => {
    const objective: Objective = {
      id: '1',
      text: 'Custom',
      type: 'default',
      progress: 0,
      complete: false,
      order: 0,
      icon: 'C',
    };
    const icon = renderObjectiveIcon(objective);
    expect(icon).toBe('C');
  });

  it('returns correct color for combat', () => {
    const objective: Objective = {
      id: '1',
      text: 'Fight',
      type: 'combat',
      progress: 0,
      complete: false,
      order: 0,
    };
    const color = getObjectiveIconColor(objective);
    expect(color.r).toBe(255);
    expect(color.g).toBe(50);
    expect(color.b).toBe(50);
  });
});
