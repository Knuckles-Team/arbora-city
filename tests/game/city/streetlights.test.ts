import { describe, it, expect } from 'vitest';
import { StreetLightManager, StreetLightType } from '../../../src/game/city/city/streetlights/streetlights.js';

describe('GAME-CITY-STREETLIGHTS-R001 — Street light placement', () => {
  it('should place a street light', () => {
    const manager = new StreetLightManager();
    const light = manager.placeLight(50, 50, StreetLightType.LED);
    expect(light).not.toBeNull();
    expect(light?.on).toBe(true);
  });

  it('should place lights with default LED type', () => {
    const manager = new StreetLightManager();
    const light = manager.placeLight(50, 50);
    expect(light?.type).toBe(StreetLightType.LED);
  });
});

describe('GAME-CITY-STREETLIGHTS-R002 — Light type definition', () => {
  it('should have predefined light types', () => {
    const manager = new StreetLightManager();
    const light = manager.placeLight(50, 50, StreetLightType.Sodium);
    expect(light?.config.maxBrightness).toBe(0.7);
  });

  it('should allow custom light type definition', () => {
    const manager = new StreetLightManager();
    manager.defineLightType(StreetLightType.LED, 1.0, 5000, 50000, 0.005);
    const light = manager.placeLight(50, 50, StreetLightType.LED);
    expect(light?.config.lifespan).toBe(50000);
  });
});

describe('GAME-CITY-STREETLIGHTS-R003 — Light toggle', () => {
  it('should toggle lights off', () => {
    const manager = new StreetLightManager();
    manager.placeLight(50, 50);
    manager.toggleLights();
    const lights = manager.getLights();
    expect(lights[0]?.on).toBe(false);
  });

  it('should toggle lights back on', () => {
    const manager = new StreetLightManager();
    manager.placeLight(50, 50);
    manager.toggleLights();
    manager.toggleLights();
    const lights = manager.getLights();
    expect(lights[0]?.on).toBe(true);
  });
});

describe('GAME-CITY-STREETLIGHTS-R004 — Light dimming', () => {
  it('should dim all lights', () => {
    const manager = new StreetLightManager();
    manager.placeLight(50, 50);
    manager.dimLights(0.5);
    const lights = manager.getLights();
    expect(lights[0]?.brightness).toBe(0.5);
  });

  it('should get dim factor', () => {
    const manager = new StreetLightManager();
    expect(manager.getDimFactor()).toBe(1.0);
    manager.dimLights(0.5);
    expect(manager.getDimFactor()).toBe(0.5);
  });
});

describe('GAME-CITY-STREETLIGHTS-R005 — Power outage', () => {
  it('should turn off lights during outage', () => {
    const manager = new StreetLightManager();
    manager.placeLight(50, 50);
    manager.handlePowerOutage(true);
    const lights = manager.getLights();
    expect(lights[0]?.on).toBe(false);
  });

  it('should turn lights back on after outage', () => {
    const manager = new StreetLightManager();
    manager.placeLight(50, 50);
    manager.handlePowerOutage(true);
    manager.handlePowerOutage(false);
    const lights = manager.getLights();
    expect(lights[0]?.on).toBe(true);
  });
});
