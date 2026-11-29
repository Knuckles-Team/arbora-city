import { describe, it, expect } from 'vitest';
import { TimeController, TimePhase, MoonPhase } from '../../../src/game/weather/weather/time/time';

describe('GAME-WEATHER-TIME-R001 — Day-night cycle', () => {
  it('should progress time', () => {
    const controller = new TimeController();
    const state = controller.progress();
    expect(state.timeOfDay).toBeGreaterThan(0);
  });

  it('should advance through phases', () => {
    const controller = new TimeController();
    const phases: TimePhase[] = [];
    for (let i = 0; i < 100; i++) {
      const state = controller.progress();
      phases.push(state.phase);
    }
    expect(phases).toContain(TimePhase.Day);
    expect(phases).toContain(TimePhase.Night);
  });
});

describe('GAME-WEATHER-TIME-R002 — Sunrise', () => {
  it('should provide sunrise color', () => {
    const controller = new TimeController();
    expect(controller.getSunriseColor()).toBe('#FF8C00');
  });
});

describe('GAME-WEATHER-TIME-R003 — Sunset', () => {
  it('should provide sunset color', () => {
    const controller = new TimeController();
    expect(controller.getSunsetColor()).toBe('#FF6347');
  });
});

describe('GAME-WEATHER-TIME-R004 — Ambient light', () => {
  it('should adjust ambient light', () => {
    const controller = new TimeController();
    for (let i = 0; i < 30; i++) {
      controller.progress();
    }
    const light = controller.getAmbientLight();
    expect(light).toBeGreaterThanOrEqual(0);
    expect(light).toBeLessThanOrEqual(1);
  });

  it('should be dark at night', () => {
    const controller = new TimeController();
    for (let i = 0; i < 70; i++) {
      controller.progress();
    }
    expect(controller.getAmbientLight()).toBe(0);
  });
});

describe('GAME-WEATHER-TIME-R006 — Night vision', () => {
  it('should enable night vision at night', () => {
    const controller = new TimeController();
    for (let i = 0; i < 70; i++) {
      controller.progress();
    }
    expect(controller.getState().nightVision).toBe(true);
  });

  it('should disable night vision during day', () => {
    const controller = new TimeController();
    for (let i = 0; i < 30; i++) {
      controller.progress();
    }
    expect(controller.getState().nightVision).toBe(false);
  });
});

describe('GAME-WEATHER-TIME-R007 — Moon phase', () => {
  it('should track moon phases', () => {
    const controller = new TimeController();
    const phase = controller.getMoonPhase();
    expect(Object.values(MoonPhase)).toContain(phase);
  });

  it('should advance moon phase daily', () => {
    const controller = new TimeController();
    const initial = controller.getMoonPhase();
    controller.setDayDuration(1);
    for (let i = 0; i < 100; i++) {
      controller.progress();
    }
    const final = controller.getMoonPhase();
    expect(final).not.toBe(initial);
  });
});

describe('GAME-WEATHER-TIME-R008 — NPC behavior', () => {
  it('should modify NPC behavior at night', () => {
    const controller = new TimeController();
    for (let i = 0; i < 70; i++) {
      controller.progress();
    }
    const behavior = controller.getNPCBehaviorModifier();
    expect(behavior.sleepiness).toBeGreaterThan(0.5);
  });

  it('should have high activity during day', () => {
    const controller = new TimeController();
    for (let i = 0; i < 30; i++) {
      controller.progress();
    }
    const behavior = controller.getNPCBehaviorModifier();
    expect(behavior.activityLevel).toBe(1.0);
  });
});
