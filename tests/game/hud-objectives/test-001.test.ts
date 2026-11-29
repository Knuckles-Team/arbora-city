// Test for GAME-HUD-OBJECTIVES-R001: Display objective text
// GAME-HUD-OBJECTIVES-R001

import { renderObjectiveText, countActiveObjectives, getAllObjectiveTexts } from '../../../src/game/hud/objectives/text';
import { type Objective } from '../../../src/game/hud/types';

describe('GAME-HUD-OBJECTIVES-R001: Display objective text', () => {
  it('renders objective text', () => {
    const objectives: Objective[] = [
      { id: '1', text: 'Find the key', type: 'explore', progress: 0.5, complete: false, order: 0 },
    ];
    const text = renderObjectiveText(objectives, 0);
    expect(text).toContain('Find the key');
  });

  it('returns empty string for invalid index', () => {
    const objectives: Objective[] = [
      { id: '1', text: 'Test', type: 'default', progress: 0, complete: false, order: 0 },
    ];
    const text = renderObjectiveText(objectives, -1);
    expect(text).toBe('');
  });

  it('counts active objectives', () => {
    const objectives: Objective[] = [
      { id: '1', text: 'Done', type: 'default', progress: 1, complete: true, order: 0 },
      { id: '2', text: 'Active', type: 'default', progress: 0, complete: false, order: 1 },
      { id: '3', text: 'Also Active', type: 'default', progress: 0.5, complete: false, order: 2 },
    ];
    const count = countActiveObjectives(objectives);
    expect(count).toBe(2);
  });

  it('gets all objective texts', () => {
    const objectives: Objective[] = [
      { id: '2', text: 'Second', type: 'default', progress: 0, complete: false, order: 1 },
      { id: '1', text: 'First', type: 'default', progress: 0, complete: false, order: 0 },
    ];
    const texts = getAllObjectiveTexts(objectives);
    expect(texts).toHaveLength(2);
    expect(texts[0]).toContain('First');
    expect(texts[1]).toContain('Second');
  });
});
