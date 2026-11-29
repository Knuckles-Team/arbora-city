import { describe, it, expect } from 'vitest';
import { WeatherManager, WeatherType } from '../../../src/game/weather/weather/weather-manager';

describe('GAME-WEATHER-SYSTEM-R001 — Clear weather', () => {
  it('should set clear weather', () => {
    const manager = new WeatherManager();
    manager.setClear();
    manager.tick();
    expect(manager.getCurrent()).toBe(WeatherType.Clear);
  });

  it('should have correct clear config', () => {
    const manager = new WeatherManager();
    manager.setClear();
    const config = manager.getConfig();
    expect(config.type).toBe(WeatherType.Clear);
    expect(config.precipitationIntensity).toBe(0);
    expect(config.visibility).toBe(1000);
  });
});

describe('GAME-WEATHER-SYSTEM-R002 — Cloudy weather', () => {
  it('should set cloudy weather', () => {
    const manager = new WeatherManager();
    manager.setCloudy();
    expect(manager.getCurrent()).toBe(WeatherType.Cloudy);
  });

  it('should have reduced visibility', () => {
    const manager = new WeatherManager();
    manager.setCloudy();
    expect(manager.getConfig().visibility).toBe(800);
  });
});

describe('GAME-WEATHER-SYSTEM-R003 — Rain weather', () => {
  it('should set rain weather', () => {
    const manager = new WeatherManager();
    manager.setRain();
    manager.tick();
    expect(manager.getCurrent()).toBe(WeatherType.Rain);
  });

  it('should have wet surfaces', () => {
    const manager = new WeatherManager();
    manager.setRain();
    expect(manager.getConfig().wetness).toBe(1.0);
  });
});

describe('GAME-WEATHER-SYSTEM-R004 — Snow weather', () => {
  it('should set snow weather', () => {
    const manager = new WeatherManager();
    manager.setSnow();
    expect(manager.getCurrent()).toBe(WeatherType.Snow);
  });
});

describe('GAME-WEATHER-SYSTEM-R005 — Fog weather', () => {
  it('should set fog weather', () => {
    const manager = new WeatherManager();
    manager.setFog();
    expect(manager.getConfig().visibility).toBe(100);
  });
});

describe('GAME-WEATHER-SYSTEM-R006 — Storm weather', () => {
  it('should set storm weather', () => {
    const manager = new WeatherManager();
    manager.setStorm();
    expect(manager.getConfig().windStrength).toBe(0.8);
  });

  it('should have maximum precipitation', () => {
    const manager = new WeatherManager();
    manager.setStorm();
    expect(manager.getConfig().precipitationIntensity).toBe(1.0);
  });
});

describe('GAME-WEATHER-SYSTEM-R007 — Weather transition', () => {
  it('should transition between weather types', () => {
    const manager = new WeatherManager();
    manager.setRain();
    // Transition progress starts at 0, increments on tick
    for (let i = 0; i < 5; i++) {
      manager.tick();
    }
    expect(manager.getTransitionProgress()).toBeGreaterThan(0);
  });

  it('should complete transition', () => {
    const manager = new WeatherManager();
    manager.setRain();
    for (let i = 0; i < 30; i++) {
      manager.tick();
    }
    expect(manager.getTransitionProgress()).toBe(1);
  });
});

describe('GAME-WEATHER-SYSTEM-R008 — Random weather', () => {
  it('should select random weather', () => {
    const manager = new WeatherManager();
    const types = new Set<WeatherType>();
    for (let i = 0; i < 100; i++) {
      types.add(manager.randomWeather());
    }
    expect(types.size).toBeGreaterThan(1);
  });
});

describe('GAME-WEATHER-SYSTEM-R009 — Weather impact', () => {
  it('should return gameplay impacts', () => {
    const manager = new WeatherManager();
    manager.setRain();
    const impact = manager.getImpact();
    expect(impact.visibility).toBeLessThan(1000);
    expect(impact.traction).toBeLessThan(1.0);
  });

  it('should have different traction for snow', () => {
    const manager = new WeatherManager();
    manager.setSnow();
    const impact = manager.getImpact();
    expect(impact.traction).toBe(0.5);
  });
});

describe('GAME-WEATHER-SYSTEM-R010 — Weather duration', () => {
  it('should set duration', () => {
    const manager = new WeatherManager();
    manager.setDuration(300);
    manager.setRain();
    // getEffectiveWeather returns the target weather during transition
    expect(manager.getCurrent()).toBe(WeatherType.Rain);
  });

  it('should transition after duration', () => {
    const manager = new WeatherManager();
    manager.setDuration(5);
    manager.setRain();
    for (let i = 0; i < 10; i++) {
      manager.tick();
    }
    expect(manager.getCurrent()).toBe(WeatherType.Rain);
  });
});
