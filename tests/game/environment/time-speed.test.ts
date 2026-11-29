import { describe, it, expect } from 'vitest';
import { TimeSpeedController } from '../../../src/game/environment/time-speed/time-speed';

describe('GAME-ENVIRONMENT-TIME-SPEED-R001 — Time speed', () => {
  it('should set time speed', () => {
    const controller = new TimeSpeedController();
    controller.setSpeed(2);
    expect(controller.getSettings().speed).toBe(2);
  });

  it('should clamp minimum speed', () => {
    const controller = new TimeSpeedController();
    controller.setSpeed(-1);
    expect(controller.getSettings().speed).toBe(0.1);
  });
});

describe('GAME-ENVIRONMENT-TIME-SPEED-R002 — Day/night ratio', () => {
  it('should set day/night ratio', () => {
    const controller = new TimeSpeedController();
    controller.setDayNightRatio(0.7);
    expect(controller.getSettings().dayRatio).toBe(0.7);
  });

  it('should clamp ratio to 0-1', () => {
    const controller = new TimeSpeedController();
    controller.setDayNightRatio(-0.5);
    expect(controller.getSettings().dayRatio).toBe(0);
    controller.setDayNightRatio(1.5);
    expect(controller.getSettings().dayRatio).toBe(1);
  });
});

describe('GAME-ENVIRONMENT-TIME-SPEED-R003 — Accelerated time', () => {
  it('should enable acceleration', () => {
    const controller = new TimeSpeedController();
    controller.enableAcceleration(true);
    expect(controller.getSettings().accelerated).toBe(true);
    expect(controller.getEffectiveSpeed()).toBeGreaterThan(0);
  });

  it('should disable acceleration', () => {
    const controller = new TimeSpeedController();
    controller.enableAcceleration(true);
    controller.enableAcceleration(false);
    expect(controller.getSettings().accelerated).toBe(false);
  });

  it('should advance time with speed', () => {
    const controller = new TimeSpeedController();
    controller.setSpeed(2);
    const advanced = controller.advanceTime(10);
    expect(advanced).toBe(20);
  });
});
