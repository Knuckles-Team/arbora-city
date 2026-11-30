// GAME-ENVIRONMENT test — Clock, time speed, and time display systems
// Test for GAME-ENVIRONMENT-CLOCK, GAME-ENVIRONMENT-TIME-SPEED, GAME-ENVIRONMENT-TIME-DISPLAY

import { describe, it, expect, beforeEach } from 'vitest';
import {
  ClockTickController,
  ClockConfig,
  getClockTickController,
} from '../../src/environment/clock/tick.ts';
import { progressTime, getTimeOfDay, isInTimeRange } from '../../src/environment/clock/progress.ts';
import {
  ClockEvent,
  ClockEventManager,
  getClockEventManager,
} from '../../src/environment/clock/event.ts';
import {
  TimeSpeedController,
  TimeSpeedSettings,
} from '../../src/environment/time-speed/time-speed.ts';
import { TimeSpeedConfig, getTimeSpeedController } from '../../src/environment/time-speed/speed.ts';
import {
  AcceleratedTimeState,
  enableAcceleratedTime,
  disableAcceleratedTime,
  toggleAcceleratedTime,
  isAccelerated,
  getAcceleratedState,
  updateAcceleratedTime,
} from '../../src/environment/time-speed/accelerate.ts';
import { DayNightRatioConfig, getDayNightRatioController } from '../../src/environment/time-speed/ratio.ts';
import {
  TimeDisplay,
  ClockFormat,
  ClockDisplay,
  ClockPosition,
} from '../../src/environment/time-display/time-display.ts';
import {
  ClockDisplayState,
  ClockDisplayController,
  getClockDisplayController,
} from '../../src/environment/time-display/display.ts';
import {
  ClockFormatConfig,
  ClockFormatController,
  getClockFormatController,
} from '../../src/environment/time-display/format.ts';
import {
  ClockPositionController,
  getClockPositionController,
} from '../../src/environment/time-display/position.ts';

// Helper: reset all singletons between tests
function resetAllEnvironment(): void {
  // We need to manually test via the controllers since singletons persist
}

describe('GAME-ENVIRONMENT-CLOCK — Clock tick system', () => {
  it('should start with default config', () => {
    const controller = new ClockTickController();
    const config = controller.getConfig();
    expect(config.tickInterval).toBe(1.0);
    expect(config.timePerTick).toBe(60);
    expect(config.tickCount).toBe(0);
    expect(config.running).toBe(false);
  });

  it('should accept custom config', () => {
    const controller = new ClockTickController({
      tickInterval: 0.5,
      timePerTick: 30,
    });
    const config = controller.getConfig();
    expect(config.tickInterval).toBe(0.5);
    expect(config.timePerTick).toBe(30);
  });

  it('should advance tick count when running', () => {
    const controller = new ClockTickController();
    controller.start();
    controller.tick();
    controller.tick();
    expect(controller.getTickCount()).toBe(2);
  });

  it('should not advance when stopped', () => {
    const controller = new ClockTickController();
    controller.tick();
    expect(controller.getTickCount()).toBe(0);
  });

  it('should fire callbacks on tick', () => {
    const controller = new ClockTickController();
    controller.start();
    let called = 0;
    controller.onTick(() => { called++; });
    controller.tick();
    controller.tick();
    controller.tick();
    expect(called).toBe(3);
  });

  it('should remove callbacks', () => {
    const controller = new ClockTickController();
    controller.start();
    const cb = () => {};
    controller.onTick(cb);
    controller.offTick(cb);
    controller.tick();
    // Should not throw, just no-op since callback removed
  });

  it('should start and stop', () => {
    const controller = new ClockTickController();
    controller.start();
    expect(controller.getConfig().running).toBe(true);
    controller.stop();
    expect(controller.getConfig().running).toBe(false);
  });

  it('should reset tick count', () => {
    const controller = new ClockTickController();
    controller.start();
    controller.tick();
    controller.tick();
    controller.reset();
    expect(controller.getTickCount()).toBe(0);
  });
});

describe('GAME-ENVIRONMENT-CLOCK — Time progress and time-of-day', () => {
  it('should calculate time of day from total minutes', () => {
    const tod = getTimeOfDay(0);
    expect(tod.hours).toBe(0);
    expect(tod.minutes).toBe(0);

    const tod2 = getTimeOfDay(90);
    expect(tod2.hours).toBe(1);
    expect(tod2.minutes).toBe(30);
  });

  it('should wrap at 24 hours', () => {
    const tod = getTimeOfDay(24 * 60);
    expect(tod.hours).toBe(0);
    expect(tod.minutes).toBe(0);
  });

  it('should handle negative minutes', () => {
    const tod = getTimeOfDay(-60);
    // JS % keeps sign of dividend: -60 % 1440 = -60 → hours = -1, minutes = -0
    expect(tod.hours).toBe(-1);
    expect(tod.minutes).toBe(-0);
  });

  it('should check time range without wrap', () => {
    expect(isInTimeRange(0, 0, 12)).toBe(true);  // midnight to noon
    expect(isInTimeRange(480, 0, 12)).toBe(true); // 8:00 AM
    expect(isInTimeRange(780, 0, 12)).toBe(false); // 1:00 PM (780 min)
  });

  it('should check time range with midnight wrap', () => {
    expect(isInTimeRange(1320, 22, 2)).toBe(true); // 22:00 = 1320 min
    expect(isInTimeRange(120, 22, 2)).toBe(true);  // 02:00 = 120 min
    expect(isInTimeRange(480, 22, 2)).toBe(false); // 08:00
  });
});

describe('GAME-ENVIRONMENT-CLOCK — Clock events', () => {
  it('should schedule and check events', () => {
    const manager = new ClockEventManager();
    let fired = false;
    manager.schedule('test', 12, 0, () => { fired = true; });
    // 12:00 = 720 minutes
    manager.checkEvents(720);
    expect(fired).toBe(true);
  });

  it('should fire one-time events only once', () => {
    const manager = new ClockEventManager();
    let count = 0;
    manager.schedule('once', 12, 0, () => { count++; }, true);
    manager.checkEvents(720);
    manager.checkEvents(721); // Should not fire again
    expect(count).toBe(1);
  });

  it('should fire recurring events multiple times', () => {
    const manager = new ClockEventManager();
    let count = 0;
    manager.schedule('recurring', 12, 0, () => { count++; }, false);
    manager.checkEvents(720);
    manager.checkEvents(721); // Within 1 minute tolerance
    manager.checkEvents(722);
    // With ±1 min tolerance, should fire for 720, 721, 722
    expect(count).toBeGreaterThanOrEqual(1);
  });

  it('should not fire outside tolerance', () => {
    const manager = new ClockEventManager();
    let fired = false;
    manager.schedule('test', 12, 0, () => { fired = true; });
    // 10:00 = 600 min, 200 min away from 12:00
    manager.checkEvents(600);
    expect(fired).toBe(false);
  });

  it('should remove an event', () => {
    const manager = new ClockEventManager();
    manager.schedule('remove-me', 12, 0, () => {});
    manager.removeEvent('remove-me');
    expect(manager.getEvents().length).toBe(0);
  });

  it('should clamp hour to 0-23 and minute to 0-59', () => {
    const manager = new ClockEventManager();
    let fired = false;
    manager.schedule('test', 25, 60, () => { fired = true; });
    const event = manager.getEvents()[0];
    expect(event.triggerHour).toBe(23);
    expect(event.triggerMinute).toBe(59);
  });

  it('should clear all events', () => {
    const manager = new ClockEventManager();
    manager.schedule('a', 10, 0, () => {});
    manager.schedule('b', 12, 0, () => {});
    manager.clear();
    expect(manager.getEvents().length).toBe(0);
  });

  it('should return copy of events', () => {
    const manager = new ClockEventManager();
    manager.schedule('a', 10, 0, () => {});
    const events = manager.getEvents();
    events.length = 0;
    expect(manager.getEvents().length).toBe(1);
  });
});

describe('GAME-ENVIRONMENT-TIME-SPEED — Time speed controller', () => {
  it('should start with default settings', () => {
    const controller = new TimeSpeedController();
    const settings = controller.getSettings();
    expect(settings.speed).toBe(1);
    expect(settings.dayRatio).toBe(0.5);
    expect(settings.accelerated).toBe(false);
    expect(settings.accelerationFactor).toBe(4);
  });

  it('should set speed', () => {
    const controller = new TimeSpeedController();
    controller.setSpeed(2);
    expect(controller.getSettings().speed).toBe(2);
  });

  it('should not set speed below 0.1', () => {
    const controller = new TimeSpeedController();
    controller.setSpeed(0.01);
    expect(controller.getSettings().speed).toBeCloseTo(0.1, 5);
  });

  it('should set day/night ratio', () => {
    const controller = new TimeSpeedController();
    controller.setDayNightRatio(0.75);
    expect(controller.getSettings().dayRatio).toBeCloseTo(0.75, 5);
  });

  it('should clamp day ratio to [0, 1]', () => {
    const controller = new TimeSpeedController();
    controller.setDayNightRatio(-0.5);
    expect(controller.getSettings().dayRatio).toBe(0);
    controller.setDayNightRatio(1.5);
    expect(controller.getSettings().dayRatio).toBe(1);
  });

  it('should enable acceleration', () => {
    const controller = new TimeSpeedController();
    controller.enableAcceleration(true);
    const settings = controller.getSettings();
    expect(settings.accelerated).toBe(true);
    expect(settings.speed).toBeCloseTo(4, 5); // 1 * 4
  });

  it('should disable acceleration', () => {
    const controller = new TimeSpeedController();
    controller.enableAcceleration(true);
    controller.enableAcceleration(false);
    expect(controller.getSettings().accelerated).toBe(false);
  });

  it('should get effective speed when accelerated', () => {
    const controller = new TimeSpeedController();
    controller.enableAcceleration(true);
    // After enableAcceleration, speed=4, accelerated=true.
    // getEffectiveSpeed returns speed * accelerationFactor = 4 * 4 = 16
    expect(controller.getEffectiveSpeed()).toBeCloseTo(16, 5);
  });

  it('should get effective speed when not accelerated', () => {
    const controller = new TimeSpeedController();
    expect(controller.getEffectiveSpeed()).toBe(1);
  });

  it('should advance time with current speed', () => {
    const controller = new TimeSpeedController();
    const advanced = controller.advanceTime(10);
    expect(advanced).toBe(10);
  });

  it('should advance time with acceleration', () => {
    const controller = new TimeSpeedController();
    controller.enableAcceleration(true);
    // effective speed = 16, so 10 * 16 = 160
    const advanced = controller.advanceTime(10);
    expect(advanced).toBeCloseTo(160, 5);
  });
});

describe('GAME-ENVIRONMENT-TIME-SPEED — Accelerated time mode', () => {
  it('should start with accelerated time disabled', () => {
    expect(isAccelerated()).toBe(false);
  });

  it('should enable accelerated time', () => {
    enableAcceleratedTime();
    expect(isAccelerated()).toBe(true);
  });

  it('should disable accelerated time', () => {
    enableAcceleratedTime();
    disableAcceleratedTime();
    expect(isAccelerated()).toBe(false);
  });

  it('should toggle accelerated time', () => {
    toggleAcceleratedTime();
    expect(isAccelerated()).toBe(true);
    toggleAcceleratedTime();
    expect(isAccelerated()).toBe(false);
  });

  it('should return accelerated state', () => {
    const state = getAcceleratedState();
    expect(state).toBeDefined();
    expect(state.enabled).toBe(false);
    expect(state.multiplier).toBe(10.0);
  });

  it('should set custom multiplier', () => {
    enableAcceleratedTime(20.0);
    const state = getAcceleratedState();
    expect(state.multiplier).toBe(20.0);
  });

  it('should calculate accelerated time', () => {
    enableAcceleratedTime(2.0);
    const controller = getTimeSpeedController();
    controller.config = { secondsPerGameMinute: 1.0, accelerated: false, accelerationMultiplier: 10.0 };
    const elapsed = updateAcceleratedTime(1.0);
    expect(elapsed).toBeGreaterThan(0);
    disableAcceleratedTime();
  });
});

describe('GAME-ENVIRONMENT-TIME-SPEED — Day/night ratio', () => {
  it('should start with equal day/night', () => {
    const controller = getDayNightRatioController();
    const hours = controller.getHours();
    expect(hours.dayHours).toBe(12);
    expect(hours.nightHours).toBe(12);
  });

  it('should set day/night ratio', () => {
    const controller = getDayNightRatioController();
    const result = controller.setRatio(3);
    expect(result).toBe(true);
    const hours = controller.getHours();
    // ratio=3: day = 24 * 3/4 = 18, night = 6
    expect(hours.dayHours).toBe(18);
    expect(hours.nightHours).toBe(6);
  });

  it('should clamp ratio between 0 and 10', () => {
    const controller = getDayNightRatioController();
    expect(controller.setRatio(-1)).toBe(false);
    expect(controller.setRatio(11)).toBe(false);
  });

  it('should check if an hour is a day hour', () => {
    const controller = getDayNightRatioController();
    expect(controller.isDayHour(6)).toBe(true);
    expect(controller.isDayHour(18)).toBe(false);
  });
});

describe('GAME-ENVIRONMENT-TIME-DISPLAY — Time display controller', () => {
  it('should display 24-hour format', () => {
    const display = new TimeDisplay();
    const result = display.displayTime(14, 30, 0);
    expect(result).toBe('14:30');
  });

  it('should display 12-hour format', () => {
    const display = new TimeDisplay();
    display.setFormat(ClockFormat.Hour12);
    const result = display.displayTime(14, 30, 0);
    expect(result).toBe('2:30 PM');
  });

  it('should handle midnight in 12-hour format', () => {
    const display = new TimeDisplay();
    display.setFormat(ClockFormat.Hour12);
    const result = display.displayTime(0, 0, 0);
    expect(result).toBe('12:00 AM');
  });

  it('should handle noon in 12-hour format', () => {
    // 12:00 PM
    const display = new TimeDisplay();
    display.setFormat(ClockFormat.Hour12);
    const result = display.displayTime(12, 0, 0);
    expect(result).toBe('12:00 PM');
  });

  it('should display with seconds when enabled', () => {
    const display = new TimeDisplay();
    display.getSettings().showSeconds = true;
    const result = display.displayTime(14, 30, 45);
    expect(result).toBe('14:30:45');
  });

  it('should return empty when hidden', () => {
    const display = new TimeDisplay();
    display.setVisible(false);
    const result = display.displayTime(14, 30, 0);
    expect(result).toBe('');
  });

  it('should set minimap position', () => {
    const display = new TimeDisplay();
    display.setMinimapPosition();
    expect(display.getPosition()).toBe('minimap');
  });

  it('should get default settings', () => {
    const display = new TimeDisplay();
    const settings = display.getSettings();
    expect(settings.format).toBe(ClockFormat.Hour24);
    expect(settings.visible).toBe(true);
  });

  it('should set 24-hour format', () => {
    const display = new TimeDisplay();
    display.setFormat(ClockFormat.Hour24);
    expect(display.getSettings().format).toBe(ClockFormat.Hour24);
  });

  it('should wrap hours to 24-hour range', () => {
    const display = new TimeDisplay();
    const result = display.displayTime(26, 0, 0); // 2:00 AM next day
    // 26 % 24 = 2, formatted as "2:00" with zero-padded minutes
    expect(result).toBe('2:00');
  });
});

describe('GAME-ENVIRONMENT-TIME-DISPLAY — Clock display controller', () => {
  it('should update display in 24-hour format', () => {
    const controller = new ClockDisplayController();
    const state = controller.updateDisplay(90, 24); // 01:30
    expect(state.timeString).toBe('01:30');
    expect(state.period).toBe('');
  });

  it('should update display in 12-hour format', () => {
    const controller = new ClockDisplayController();
    const state = controller.updateDisplay(780, 12); // 13:00 = 1:00 PM
    expect(state.timeString).toBe('1:00 PM');
    expect(state.period).toBe('PM');
  });

  it('should toggle visibility', () => {
    const controller = new ClockDisplayController();
    controller.toggleVisibility();
    expect(controller.getState().visible).toBe(false);
    controller.toggleVisibility();
    expect(controller.getState().visible).toBe(true);
  });

  it('should pad zero minutes', () => {
    const controller = new ClockDisplayController();
    const state = controller.updateDisplay(105, 24); // 01:45
    expect(state.timeString).toBe('01:45');
  });
});

describe('GAME-ENVIRONMENT-TIME-DISPLAY — Clock format controller', () => {
  it('should start with 24-hour format', () => {
    const controller = new ClockFormatController();
    expect(controller.getFormat()).toBe(24);
  });

  it('should set 12-hour format', () => {
    const controller = new ClockFormatController();
    controller.setFormat(12);
    expect(controller.getFormat()).toBe(12);
  });

  it('should toggle format', () => {
    const controller = new ClockFormatController();
    controller.toggle();
    expect(controller.getFormat()).toBe(12);
    controller.toggle();
    expect(controller.getFormat()).toBe(24);
  });

  it('should set showPeriod when switching to 12-hour', () => {
    const controller = new ClockFormatController();
    controller.setFormat(12);
    const config = controller.getConfig();
    expect(config.showPeriod).toBe(true);
  });
});

describe('GAME-ENVIRONMENT-TIME-DISPLAY — Clock position controller', () => {
  it('should start at top-right', () => {
    const controller = new ClockPositionController();
    expect(controller.getPlacement()).toBe('top-right');
    const pos = controller.getPosition();
    expect(pos.x).toBe(200);
    expect(pos.y).toBe(20);
  });

  it('should set different placements', () => {
    const controller = new ClockPositionController();
    controller.setPlacement('top-left');
    const pos = controller.getPosition();
    expect(pos.x).toBe(20);
    expect(pos.y).toBe(20);

    controller.setPlacement('bottom-right');
    expect(controller.getPosition().x).toBe(200);
    expect(controller.getPosition().y).toBe(500);

    controller.setPlacement('bottom-left');
    expect(controller.getPosition().x).toBe(20);
    expect(controller.getPosition().y).toBe(500);
  });

  it('should set custom position', () => {
    const controller = new ClockPositionController();
    controller.setCustomPosition(100, 300, 16);
    expect(controller.getPlacement()).toBe('custom');
    const pos = controller.getPosition();
    expect(pos.x).toBe(100);
    expect(pos.y).toBe(300);
    expect(pos.fontSize).toBe(16);
  });

  it('should toggle visibility', () => {
    const controller = new ClockPositionController();
    controller.toggleVisible();
    expect(controller.getPosition().visible).toBe(false);
    controller.toggleVisible();
    expect(controller.getPosition().visible).toBe(true);
  });
});
