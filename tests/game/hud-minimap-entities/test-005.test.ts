// Test for GAME-HUD-MINIMAP-ENTITIES-R005: Change minimap zoom
// GAME-HUD-MINIMAP-ENTITIES-R005

import { changeMinimapZoom, zoomIn, zoomOut, resetZoom } from '../../../src/game/hud/minimap/entities/zoom';

describe('GAME-HUD-MINIMAP-ENTITIES-R005: Change minimap zoom', () => {
  it('changes zoom level', () => {
    const state = { zoom: 1.0 } as any;
    const result = changeMinimapZoom(state, 2.0);
    expect(result.zoom).toBe(2.0);
  });

  it('clamps zoom to max', () => {
    const state = { zoom: 1.0 } as any;
    const result = changeMinimapZoom(state, 10.0, { maxZoom: 4.0 });
    expect(result.zoom).toBe(4.0);
  });

  it('clamps zoom to min', () => {
    const state = { zoom: 1.0 } as any;
    const result = changeMinimapZoom(state, 0.1, { minZoom: 0.25 });
    expect(result.zoom).toBe(0.25);
  });

  it('zooms in', () => {
    const state = { zoom: 1.0 } as any;
    const result = zoomIn(state, 2);
    expect(result.zoom).toBe(2.0);
  });

  it('zooms out', () => {
    const state = { zoom: 2.0 } as any;
    const result = zoomOut(state, 0.5);
    expect(result.zoom).toBe(1.0);
  });

  it('resets zoom', () => {
    const state = { zoom: 3.0 } as any;
    const result = resetZoom(state);
    expect(result.zoom).toBe(1.0);
  });
});
