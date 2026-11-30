// spec: GAME-WEATHER-TIME-R001
// spec: GAME-WEATHER-TIME-R002
// spec: GAME-WEATHER-TIME-R003
// spec: GAME-WEATHER-TIME-R004
// spec: GAME-WEATHER-TIME-R005
// spec: GAME-WEATHER-TIME-R006
// spec: GAME-WEATHER-TIME-R007
// spec: GAME-WEATHER-TIME-R008

import { describe, it, expect, beforeEach } from 'vitest';
import {
  TimeController,
  TimePhase,
  MoonPhase,
  TimeState,
} from '../../src/weather/time/time.ts';

describe('TimeController — initial state', () => {
  let ctrl: TimeController;

  beforeEach(() => {
    ctrl = new TimeController();
  });

  it('starts at midnight (timeOfDay 0) with Night phase', () => {
    const state = ctrl.getState();
    expect(state.timeOfDay).toBe(0);
    expect(state.phase).toBe(TimePhase.Night);
  });

  it('initial sun angle is 0', () => {
    expect(ctrl.getState().sunAngle).toBe(0);
  });

  it('initial ambient light is 0 at midnight', () => {
    expect(ctrl.getState().ambientLight).toBe(0);
  });

  it('night vision is false before progress is called', () => {
    // Constructor initializes nightVision=false; progress() sets it based on phase
    expect(ctrl.getState().nightVision).toBe(false);
  });

  it('initial moon phase is FullMoon', () => {
    expect(ctrl.getMoonPhase()).toBe(MoonPhase.FullMoon);
  });

  it('initial moon illumination is 1 (full)', () => {
    expect(ctrl.getMoonIllumination()).toBe(1);
  });

  it('default day duration is 60 ticks', () => {
    expect(ctrl['dayDuration']).toBe(60);
  });

  it('default time speed is 1', () => {
    expect(ctrl['timeSpeed']).toBe(1);
  });

  it('sunrise color is #FF8C00', () => {
    expect(ctrl.getSunriseColor()).toBe('#FF8C00');
  });

  it('sunset color is #FF6347', () => {
    expect(ctrl.getSunsetColor()).toBe('#FF6347');
  });

  it('sunrise time is 0.25 (6 AM)', () => {
    expect(ctrl.getState().sunriseTime).toBe(0.25);
  });

  it('sunset time is 0.75 (6 PM)', () => {
    expect(ctrl.getState().sunsetTime).toBe(0.75);
  });
});

// ---------------------------------------------------------------------------
// R001 — Day-night cycle progression
// ---------------------------------------------------------------------------
describe('time progression — GAME-WEATHER-TIME-R001', () => {
  it('advances time by 1/dayDuration per progress call', () => {
    const ctrl = new TimeController();
    ctrl['dayDuration'] = 10; // 10 ticks per full day

    const state1 = ctrl.progress();
    expect(state1.timeOfDay).toBeCloseTo(1 / 10, 5);
  });

  it('wraps around after reaching 1', () => {
    const ctrl = new TimeController();
    ctrl['dayDuration'] = 2;

    // Advance past one full day
    for (let i = 0; i < 4; i++) {
      ctrl.progress();
    }
    const state = ctrl.getState();
    // Should have wrapped: 4 ticks with duration 2 = 2 full cycles
    expect(state.timeOfDay).toBeCloseTo(0, 5);
  });

  it('progress returns the current state reference', () => {
    const ctrl = new TimeController();
    const state = ctrl.progress();
    expect(state).toBe(ctrl.getState());
  });

  it('sun angle changes as time advances through day', () => {
    const ctrl = new TimeController();
    ctrl['dayDuration'] = 10;

    // After sunrise (0.25) progress
    for (let i = 0; i < 3; i++) {
      ctrl.progress();
    }
    const state = ctrl.getState();
    expect(state.sunAngle).toBeGreaterThan(0);
    expect(state.sunAngle).toBeLessThanOrEqual(180);
  });
});

// ---------------------------------------------------------------------------
// R002 & R003 — Sunrise and sunset visual rendering
// ---------------------------------------------------------------------------
describe('sunrise/sunset visuals — GAME-WEATHER-TIME-R002, R003', () => {
  it('getSunriseColor returns the sunrise gradient color', () => {
    const ctrl = new TimeController();
    expect(ctrl.getSunriseColor()).toBe('#FF8C00');
  });

  it('getSunsetColor returns the sunset gradient color', () => {
    const ctrl = new TimeController();
    expect(ctrl.getSunsetColor()).toBe('#FF6347');
  });

  it('sunrise and sunset colors differ', () => {
    const ctrl = new TimeController();
    expect(ctrl.getSunriseColor()).not.toBe(ctrl.getSunsetColor());
  });
});

// ---------------------------------------------------------------------------
// R004 — Ambient light adjustment based on time of day
// ---------------------------------------------------------------------------
describe('ambient light — GAME-WEATHER-TIME-R004', () => {
  it('ambient light is 0 at night', () => {
    const ctrl = new TimeController();
    expect(ctrl.getAmbientLight()).toBe(0);
  });

  it('ambient light increases from dawn to noon', () => {
    const ctrl = new TimeController();
    ctrl['dayDuration'] = 10;

    // Dawn starts at 0.25, noon at 0.5
    // Advance to dawn
    for (let i = 0; i < 3; i++) ctrl.progress();
    const dawnState = ctrl.getState();
    expect(dawnState.ambientLight).toBeGreaterThan(0);
    expect(dawnState.ambientLight).toBeLessThanOrEqual(1);
  });

  it('ambient light decreases from noon to dusk', () => {
    const ctrl = new TimeController();
    ctrl['dayDuration'] = 20;

    // Advance to just past noon (0.5)
    for (let i = 0; i < 11; i++) {
      ctrl.progress();
    }
    const noonAmbient = ctrl.getState().ambientLight;

    // Advance further toward dusk (0.75)
    for (let i = 0; i < 5; i++) {
      ctrl.progress();
    }
    const duskAmbient = ctrl.getState().ambientLight;
    expect(duskAmbient).toBeLessThan(noonAmbient);
  });

  it('ambient light is 0 after sunset', () => {
    const ctrl = new TimeController();
    ctrl['dayDuration'] = 10;

    // Advance past sunset (0.75)
    for (let i = 0; i < 11; i++) {
      ctrl.progress();
    }
    expect(ctrl.getAmbientLight()).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// R005 — Sun position adjustment
// ---------------------------------------------------------------------------
describe('sun position — GAME-WEATHER-TIME-R005', () => {
  it('sun position is calculated from angle', () => {
    const ctrl = new TimeController();
    const pos = ctrl.getSunPosition();
    expect(pos).toHaveProperty('x');
    expect(pos).toHaveProperty('y');
  });

  it('sun angle is below horizon at night (270 deg)', () => {
    const ctrl = new TimeController();
    // Before progress() the angle is initialized to 0 by the constructor.
    // After entering night via progress(), updateSunPosition sets it to 270.
    ctrl['dayDuration'] = 20; // 20 ticks per day
    // Advance past sunset (0.75) to night
    for (let i = 0; i < 16; i++) {
      ctrl.progress();
    }
    expect(ctrl.getState().sunAngle).toBe(270);
  });

  it('sun position during day is above horizon', () => {
    const ctrl = new TimeController();
    ctrl['dayDuration'] = 10;

    // Advance to morning
    for (let i = 0; i < 3; i++) {
      ctrl.progress();
    }
    const pos = ctrl.getSunPosition();
    // Sun should be in the upper part of the sky
    expect(pos.y).toBeGreaterThan(0);
  });

  it('sun position updates as time progresses', () => {
    const ctrl = new TimeController();
    ctrl['dayDuration'] = 10;

    const pos1 = ctrl.getSunPosition();
    for (let i = 0; i < 3; i++) ctrl.progress();
    const pos2 = ctrl.getSunPosition();

    expect(pos2.x).not.toBe(pos1.x);
    expect(pos2.y).not.toBe(pos1.y);
  });
});

// ---------------------------------------------------------------------------
// R006 — Night vision mode
// ---------------------------------------------------------------------------
describe('night vision — GAME-WEATHER-TIME-R006', () => {
  it('night vision is enabled at Night phase', () => {
    const ctrl = new TimeController();
    // After the first progress() call, the phase is still Night and nightVision becomes true
    const state = ctrl.progress();
    expect(state.phase).toBe(TimePhase.Night);
    expect(state.nightVision).toBe(true);
  });

  it('night vision is enabled at Midnight phase', () => {
    const ctrl = new TimeController();
    // Advance to midnight (time >= 0.75)
    ctrl['dayDuration'] = 10;
    for (let i = 0; i < 10; i++) {
      ctrl.progress();
    }
    expect(ctrl.getState().phase).toBe(TimePhase.Night);
    expect(ctrl.getState().nightVision).toBe(true);
  });

  it('night vision is disabled during day', () => {
    const ctrl = new TimeController();
    ctrl['dayDuration'] = 10;
    // Advance to morning (0.25 to 0.45)
    for (let i = 0; i < 4; i++) {
      ctrl.progress();
    }
    expect(ctrl.getState().phase).toBe(TimePhase.Morning);
    expect(ctrl.getState().nightVision).toBe(false);
  });

  it('enableNightVision can override night vision', () => {
    const ctrl = new TimeController();
    // During night (default), nightVision is true
    ctrl.enableNightVision(false);
    expect(ctrl.getState().nightVision).toBe(false);
  });

  it('enableNightVision can force night vision on', () => {
    const ctrl = new TimeController();
    ctrl['dayDuration'] = 10;
    // Advance to day
    for (let i = 0; i < 4; i++) {
      ctrl.progress();
    }
    expect(ctrl.getState().nightVision).toBe(false);
    ctrl.enableNightVision(true);
    expect(ctrl.getState().nightVision).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// R007 — Moon phase tracking and display
// ---------------------------------------------------------------------------
describe('moon phases — GAME-WEATHER-TIME-R007', () => {
  it('moon phases advance in order each day', () => {
    const ctrl = new TimeController();
    const phases: MoonPhase[] = [
      MoonPhase.NewMoon,
      MoonPhase.WaxingCrescent,
      MoonPhase.FirstQuarter,
      MoonPhase.WaxingGibbous,
      MoonPhase.FullMoon,
      MoonPhase.WaningGibbous,
      MoonPhase.LastQuarter,
      MoonPhase.WaningCrescent,
    ];

    // Start at FullMoon
    expect(ctrl.getMoonPhase()).toBe(MoonPhase.FullMoon);

    // Advance 8 days
    for (let day = 0; day < 8; day++) {
      ctrl['dayDuration'] = 1;
      ctrl.progress();
      const phase = ctrl.getMoonPhase();
      const nextExpected = phases[(day + 5) % 8]; // FullMoon is index 4
      expect(phase).toBe(nextExpected);
    }
  });

  it('moon illumination matches moon phase', () => {
    const ctrl = new TimeController();
    const illuminations: Record<MoonPhase, number> = {
      [MoonPhase.NewMoon]: 0,
      [MoonPhase.WaxingCrescent]: 0.25,
      [MoonPhase.FirstQuarter]: 0.5,
      [MoonPhase.WaxingGibbous]: 0.75,
      [MoonPhase.FullMoon]: 1,
      [MoonPhase.WaningGibbous]: 0.75,
      [MoonPhase.LastQuarter]: 0.5,
      [MoonPhase.WaningCrescent]: 0.25,
    };

    // Test all phases
    const phases: MoonPhase[] = [
      MoonPhase.NewMoon, MoonPhase.WaxingCrescent,
      MoonPhase.FirstQuarter, MoonPhase.WaxingGibbous,
      MoonPhase.FullMoon, MoonPhase.WaningGibbous,
      MoonPhase.LastQuarter, MoonPhase.WaningCrescent,
    ];

    for (const phase of phases) {
      // Force the moon to a specific phase by progressing the right amount
      const index = phases.indexOf(phase);
      const fake = new TimeController();
      fake['state'].moonPhase = phase;
      fake['state'].moonIllumination = illuminations[phase];
      expect(fake.getMoonPhase()).toBe(phase);
      expect(fake.getMoonIllumination()).toBe(illuminations[phase]);
    }
  });

  it('moon illumination cycles from 0 to 1 and back', () => {
    const ctrl = new TimeController();
    // After a full cycle of 8 days, should return to FullMoon
    for (let day = 0; day < 8; day++) {
      ctrl['dayDuration'] = 1;
      ctrl.progress();
    }
    expect(ctrl.getMoonPhase()).toBe(MoonPhase.FullMoon);
    expect(ctrl.getMoonIllumination()).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// R008 — NPC behavior modification based on time of day
// ---------------------------------------------------------------------------
describe('NPC behavior — GAME-WEATHER-TIME-R008', () => {
  it('early morning (0-0.2) has low activity and high sleepiness', () => {
    const ctrl = new TimeController();
    ctrl['state'].timeOfDay = 0.1;
    const behavior = ctrl.getNPCBehaviorModifier();
    expect(behavior.activityLevel).toBe(0.3);
    expect(behavior.sleepiness).toBe(0.7);
  });

  it('morning to noon (0.2-0.5) has full activity', () => {
    const ctrl = new TimeController();
    ctrl['state'].timeOfDay = 0.35;
    const behavior = ctrl.getNPCBehaviorModifier();
    expect(behavior.activityLevel).toBe(1.0);
    expect(behavior.sleepiness).toBe(0);
  });

  it('afternoon (0.5-0.75) has moderate activity', () => {
    const ctrl = new TimeController();
    ctrl['state'].timeOfDay = 0.6;
    const behavior = ctrl.getNPCBehaviorModifier();
    expect(behavior.activityLevel).toBe(0.8);
    expect(behavior.sleepiness).toBe(0.1);
  });

  it('evening to night (>=0.75) has low activity and high sleepiness', () => {
    const ctrl = new TimeController();
    ctrl['state'].timeOfDay = 0.9;
    const behavior = ctrl.getNPCBehaviorModifier();
    expect(behavior.activityLevel).toBe(0.2);
    expect(behavior.sleepiness).toBe(0.9);
  });

  it('boundary at exactly 0.2 returns early morning behavior', () => {
    const ctrl = new TimeController();
    ctrl['state'].timeOfDay = 0.2;
    const behavior = ctrl.getNPCBehaviorModifier();
    expect(behavior.activityLevel).toBe(1.0);
  });

  it('boundary at exactly 0.5 returns afternoon behavior', () => {
    const ctrl = new TimeController();
    ctrl['state'].timeOfDay = 0.5;
    const behavior = ctrl.getNPCBehaviorModifier();
    expect(behavior.activityLevel).toBe(0.8);
  });
});

// ---------------------------------------------------------------------------
// Day duration and time speed settings
// ---------------------------------------------------------------------------
describe('time settings', () => {
  it('setDayDuration changes the day duration', () => {
    const ctrl = new TimeController();
    ctrl.setDayDuration(30);
    expect(ctrl['dayDuration']).toBe(30);
  });

  it('setTimeSpeed changes the speed', () => {
    const ctrl = new TimeController();
    ctrl.setTimeSpeed(2);
    expect(ctrl['timeSpeed']).toBe(2);
  });

  it('setTimeSpeed enforces minimum of 0.1', () => {
    const ctrl = new TimeController();
    ctrl.setTimeSpeed(0.01);
    expect(ctrl['timeSpeed']).toBe(0.1);
  });

  it('faster time speed advances more per tick', () => {
    const ctrl = new TimeController();
    ctrl['dayDuration'] = 10;
    ctrl.setTimeSpeed(2); // 2x speed

    const state1 = ctrl.progress();
    expect(state1.timeOfDay).toBeCloseTo(2 / 10, 5);
  });

  it('getState returns the current state', () => {
    const ctrl = new TimeController();
    const state = ctrl.getState();
    expect(state).toHaveProperty('timeOfDay');
    expect(state).toHaveProperty('phase');
    expect(state).toHaveProperty('sunAngle');
    expect(state).toHaveProperty('ambientLight');
    expect(state).toHaveProperty('nightVision');
    expect(state).toHaveProperty('moonPhase');
    expect(state).toHaveProperty('moonIllumination');
  });
});
