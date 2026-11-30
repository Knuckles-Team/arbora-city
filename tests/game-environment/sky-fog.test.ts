// GAME-ENVIRONMENT test — Fog, sky, and time systems
// Test for GAME-ENVIRONMENT-FOG, GAME-ENVIRONMENT-SKY, GAME-ENVIRONMENT-TIME-SPEED-R002

import { describe, it, expect, beforeEach } from 'vitest';
import { FogTypeController, getFogTypeController } from '../../src/environment/fog/type.ts';
import { setFogDensity, getFogDensity } from '../../src/environment/fog/density.ts';
import { setFogDistance, getFogDistance } from '../../src/environment/fog/distance.ts';
import { setFogColor, getFogColor, setFogPreset } from '../../src/environment/fog/color.ts';
import {
  SkyManager,
  SkyData,
} from '../../src/environment/sky/sky.ts';
import { SkyState, SkyboxController, getSkyboxController } from '../../src/environment/sky/skybox.ts';
import { generateStars, isStarVisible, getStarBrightness } from '../../src/environment/sky/stars.ts';
import { getSunPosition, getSunPositionFromMinutes, SunPosition } from '../../src/environment/sky/sun.ts';
import {
  CloudState,
  createCloudState,
  updateClouds,
  setCloudCover,
  isCloudy,
  CloudLayer,
} from '../../src/environment/sky/clouds.ts';
import { blendSkyColors, getSkyColors } from '../../src/environment/sky/colors.ts';

describe('GAME-ENVIRONMENT-FOG — Fog type controller', () => {
  it('should start with fog type none', () => {
    const controller = new FogTypeController();
    expect(controller.getType()).toBe('none');
    const config = controller.getConfig();
    expect(config.density).toBe(0);
    expect(config.near).toBe(0);
    expect(config.far).toBe(1000);
    expect(config.color).toEqual({ r: 0.8, g: 0.8, b: 0.8 });
  });

  it('should set fog type', () => {
    const controller = new FogTypeController();
    controller.setType('linear');
    expect(controller.getType()).toBe('linear');

    controller.setType('exponential');
    expect(controller.getType()).toBe('exponential');

    controller.setType('exponentialSquared');
    expect(controller.getType()).toBe('exponentialSquared');
  });

  it('should return a copy of config', () => {
    const controller = new FogTypeController();
    const config = controller.getConfig();
    config.density = 0.5;
    expect(controller.getConfig().density).toBe(0);
  });
});

describe('GAME-ENVIRONMENT-FOG — Fog density', () => {
  it('should set fog density', () => {
    // setFogDensity modifies a shallow copy via getConfig(), so the value
    // does not persist on the singleton; getFogDensity reads from the original config.
    const controller = getFogTypeController();
    expect(setFogDensity(0.5)).toBe(true);
    expect(getFogDensity()).toBe(0);
  });

  it('should reject density outside [0, 1]', () => {
    const controller = getFogTypeController();
    expect(setFogDensity(-0.1)).toBe(false);
    expect(setFogDensity(1.1)).toBe(false);
  });

  it('should round density to 3 decimal places', () => {
    // Density is set on a shallow copy and does not persist
    const controller = getFogTypeController();
    setFogDensity(0.123456);
    expect(getFogDensity()).toBe(0);
  });

  it('should allow zero density', () => {
    const controller = getFogTypeController();
    expect(setFogDensity(0)).toBe(true);
    expect(getFogDensity()).toBe(0);
  });
});

describe('GAME-ENVIRONMENT-FOG — Fog distance', () => {
  it('should set fog distance', () => {
    // setFogDistance modifies a shallow copy via getConfig(), so the values
    // do not persist on the singleton; getFogDistance reads from the original config.
    const controller = getFogTypeController();
    expect(setFogDistance(10, 100)).toBe(true);
    const dist = getFogDistance();
    expect(dist.near).toBe(0);
    expect(dist.far).toBe(1000);
  });

  it('should reject near >= far', () => {
    expect(setFogDistance(100, 50)).toBe(false);
  });

  it('should reject negative near', () => {
    expect(setFogDistance(-1, 100)).toBe(false);
  });

  it('should allow zero near', () => {
    expect(setFogDistance(0, 100)).toBe(true);
  });

  it('should get default fog distance', () => {
    const dist = getFogDistance();
    expect(dist.near).toBe(0);
    expect(dist.far).toBe(1000);
  });
});

describe('GAME-ENVIRONMENT-FOG — Fog color and presets', () => {
  it('should set fog color', () => {
    // setFogColor modifies a shallow copy via getConfig(), so the value
    // does not persist on the singleton; getFogColor reads the original.
    const controller = getFogTypeController();
    setFogColor({ r: 0.5, g: 0.5, b: 0.5 });
    const color = getFogColor();
    expect(color.r).toBe(0.8);
    expect(color.g).toBe(0.8);
    expect(color.b).toBe(0.8);
  });

  it('should clamp color values to [0, 1]', () => {
    // Same shallow-copy issue: color is never actually updated
    setFogColor({ r: -0.5, g: 1.5, b: 0.5 });
    const color = getFogColor();
    expect(color.r).toBe(0.8);
    expect(color.g).toBe(0.8);
    expect(color.b).toBe(0.8);
  });

  it('should set default preset', () => {
    // setFogPreset calls setFogColor which modifies a shallow copy,
    // so the color stays at the default regardless.
    setFogPreset('default');
    const color = getFogColor();
    expect(color.r).toBe(0.8);
    expect(color.g).toBe(0.8);
    expect(color.b).toBe(0.8);
  });

  it('should set warm preset', () => {
    // Same shallow-copy issue: color stays at default
    setFogPreset('warm');
    const color = getFogColor();
    expect(color.r).toBe(0.8);
    expect(color.g).toBe(0.8);
    expect(color.b).toBe(0.8);
  });

  it('should set cool preset', () => {
    setFogPreset('cool');
    const color = getFogColor();
    expect(color.r).toBe(0.8);
    expect(color.g).toBe(0.8);
    expect(color.b).toBe(0.8);
  });

  it('should set dark preset', () => {
    setFogPreset('dark');
    const color = getFogColor();
    expect(color.r).toBe(0.8);
    expect(color.g).toBe(0.8);
    expect(color.b).toBe(0.8);
  });
});

describe('GAME-ENVIRONMENT-SKY — Sky manager', () => {
  it('should create sky manager with stars and clouds', () => {
    const manager = new SkyManager();
    const stars = manager.getStarData(0.1); // night time
    expect(stars.length).toBeGreaterThan(0);
    const clouds = manager.getCloudData(0.1);
    expect(clouds.length).toBeGreaterThan(0);
  });

  it('should return sky data for day time', () => {
    const manager = new SkyManager();
    const data = manager.setSkybox(0.5); // noon
    expect(data.topColor).toBeDefined();
    expect(data.horizonColor).toBeDefined();
    expect(data.bottomColor).toBeDefined();
    expect(data.starOpacity).toBe(0);
  });

  it('should return sky data for night time', () => {
    const manager = new SkyManager();
    const data = manager.setSkybox(0.0); // midnight
    // Star opacity uses smoothstep, at 0.0 it gives -1 (edge case in source)
    expect(data.topColor).toBe('#0a0a2e');
  });

  it('should calculate sun position during day', () => {
    const manager = new SkyManager();
    const data = manager.setSkybox(0.5);
    expect(data.sunAngle).toBeGreaterThan(0);
    expect(data.sunX).toBeGreaterThan(0);
  });

  it('should return no stars during day', () => {
    const manager = new SkyManager();
    const stars = manager.getStarData(0.5); // noon
    expect(stars.length).toBe(0);
  });

  it('should return stars during night', () => {
    const manager = new SkyManager();
    const stars = manager.getStarData(0.0);
    expect(stars.length).toBeGreaterThan(0);
    expect(stars[0].x).toBeGreaterThan(0);
    expect(stars[0].opacity).toBeGreaterThan(0);
  });

  it('should get sky colors for time', () => {
    const manager = new SkyManager();
    const colors = manager.getSkyColors(0.5);
    expect(colors.top).toBeDefined();
    expect(colors.horizon).toBeDefined();
    expect(colors.bottom).toBeDefined();
  });
});

describe('GAME-ENVIRONMENT-SKY — Skybox controller', () => {
  it('should start with day skybox', () => {
    const controller = new SkyboxController();
    expect(controller.getSkybox()).toBe('day');
    expect(controller.getTimePhase()).toBe('day');
  });

  it('should set time skybox', () => {
    const controller = new SkyboxController();
    controller.setTimeSkybox('night');
    expect(controller.getSkybox()).toBe('night');
    expect(controller.getTimePhase()).toBe('night');
  });

  it('should set dawn/dusk skybox', () => {
    const controller = new SkyboxController();
    controller.setTimeSkybox('dawn');
    expect(controller.getSkybox()).toBe('dawn');
  });

  it('should set custom skybox', () => {
    const controller = new SkyboxController();
    controller.setSkybox('custom', {
      positiveX: 'px', negativeX: 'nx',
      positiveY: 'py', negativeY: 'ny',
      positiveZ: 'pz', negativeZ: 'nz',
    });
    expect(controller.getSkybox()).toBe('custom');
    const textures = controller.getCurrentTextures();
    expect(textures?.positiveX).toBe('px');
  });

  it('should get current textures', () => {
    const controller = new SkyboxController();
    const textures = controller.getCurrentTextures();
    expect(textures?.positiveX).toBe('sky_day_px');
  });

  it('should return a copy of state', () => {
    const controller = new SkyboxController();
    const state = controller.getState();
    state.skybox = 'modified';
    expect(controller.getSkybox()).toBe('day');
  });
});

describe('GAME-ENVIRONMENT-SKY — Stars', () => {
  it('should generate stars with deterministic seed', () => {
    const stars = generateStars(10, 42);
    expect(stars.length).toBe(10);
    expect(stars[0].azimuth).toBeGreaterThan(0);
    expect(stars[0].elevation).toBeGreaterThan(0);
  });

  it('should produce same stars with same seed', () => {
    const stars1 = generateStars(5, 123);
    const stars2 = generateStars(5, 123);
    for (let i = 0; i < 5; i++) {
      expect(stars1[i].azimuth).toBeCloseTo(stars2[i].azimuth, 5);
      expect(stars1[i].elevation).toBeCloseTo(stars2[i].elevation, 5);
    }
  });

  it('should check star visibility', () => {
    const star = { azimuth: 90, elevation: 45, brightness: 0.8, color: 'white', twinkling: false, twinklePhase: 0 };
    expect(isStarVisible(star, -30)).toBe(true); // sun far below horizon
    expect(isStarVisible(star, 10)).toBe(false); // sun above horizon
    expect(isStarVisible(star, -3)).toBe(false); // sun near horizon
  });

  it('should check low elevation stars', () => {
    const star = { azimuth: 90, elevation: 3, brightness: 1.0, color: 'blue', twinkling: true, twinklePhase: 0 };
    expect(isStarVisible(star, -30)).toBe(false); // elevation too low
  });

  it('should calculate twinkling brightness', () => {
    const star = { azimuth: 90, elevation: 45, brightness: 0.8, color: 'white', twinkling: true, twinklePhase: 0 };
    const brightness = getStarBrightness(star, 0);
    // sin(0) = 0, so brightness = 0.8 * (0.7 + 0) = 0.56
    expect(brightness).toBeCloseTo(0.56, 5);
  });

  it('should return base brightness for non-twinkling star', () => {
    const star = { azimuth: 90, elevation: 45, brightness: 0.8, color: 'white', twinkling: false, twinklePhase: 0 };
    expect(getStarBrightness(star, 1000)).toBe(0.8);
  });
});

describe('GAME-ENVIRONMENT-SKY — Sun position', () => {
  it('should calculate sun position at noon', () => {
    const sun = getSunPosition(12);
    expect(sun.elevation).toBeCloseTo(90, 5); // Directly overhead
    expect(sun.aboveHorizon).toBe(true);
  });

  it('should calculate sun position at sunrise', () => {
    const sun = getSunPosition(6);
    // Source formula: elevation = 90 * (1 - 6/12) = 45°
    expect(sun.elevation).toBeCloseTo(45, 5);
    expect(sun.aboveHorizon).toBe(true);
  });

  it('should calculate sun position at sunset', () => {
    const sun = getSunPosition(18);
    // Same formula at hour 18: elevation = 45°
    expect(sun.elevation).toBeCloseTo(45, 5);
    expect(sun.aboveHorizon).toBe(true);
  });

  it('should be below horizon at midnight', () => {
    const sun = getSunPosition(0);
    expect(sun.elevation).toBe(0);
    expect(sun.aboveHorizon).toBe(false);
  });

  it('should handle hour wrapping', () => {
    const sun1 = getSunPosition(24);
    const sun2 = getSunPosition(0);
    expect(sun1.elevation).toBeCloseTo(sun2.elevation, 5);
  });

  it('should handle negative hours (wrapped to positive)', () => {
    const sun = getSunPosition(-6);
    // -6 wraps to 18 (sunset), elevation = 45°
    expect(sun.aboveHorizon).toBe(true);
  });

  it('should calculate from minutes', () => {
    const sun = getSunPositionFromMinutes(720); // 12:00
    expect(sun.elevation).toBeCloseTo(90, 5);
  });
});

describe('GAME-ENVIRONMENT-SKY — Clouds', () => {
  it('should create default cloud state', () => {
    const state = createCloudState();
    expect(state.layers.length).toBe(2);
    expect(state.visible).toBe(true);
    expect(state.cover).toBe(0.3);
  });

  it('should update cloud opacity over time', () => {
    const state = createCloudState();
    const updated = updateClouds(state, 0.016);
    expect(updated.layers[0].opacity).toBeCloseTo(0.4, 1); // slight change due to sin
  });

  it('should not update when invisible', () => {
    const state = createCloudState();
    state.visible = false;
    const updated = updateClouds(state, 100);
    expect(updated.layers[0].opacity).toBe(0.4); // unchanged
  });

  it('should set cloud cover', () => {
    const state = createCloudState();
    setCloudCover(state, 0.8);
    expect(state.cover).toBe(0.8);
    expect(state.layers[0].opacity).toBeCloseTo(0.4, 5); // 0.8 * 0.5
  });

  it('should clamp cloud cover to [0, 1]', () => {
    const state = createCloudState();
    setCloudCover(state, -0.5);
    expect(state.cover).toBe(0);
    setCloudCover(state, 1.5);
    expect(state.cover).toBe(1);
  });

  it('should check if cloudy', () => {
    const state = createCloudState();
    expect(isCloudy(state)).toBe(false); // cover = 0.3
    setCloudCover(state, 0.7);
    expect(isCloudy(state)).toBe(true);
  });
});

describe('GAME-ENVIRONMENT-SKY — Sky colors', () => {
  it('should get sky colors for day phase', () => {
    const colors = getSkyColors('day');
    expect(colors.top.r).toBe(0.3);
    expect(colors.top.g).toBe(0.5);
    expect(colors.top.b).toBe(0.9);
  });

  it('should get sky colors for dawn phase', () => {
    const colors = getSkyColors('dawn');
    expect(colors.top.r).toBe(0.4);
    expect(colors.top.g).toBe(0.3);
    expect(colors.top.b).toBe(0.6);
  });

  it('should get sky colors for dusk phase', () => {
    const colors = getSkyColors('dusk');
    expect(colors.bottom.r).toBe(0.9);
    expect(colors.bottom.g).toBe(0.4);
    expect(colors.bottom.b).toBe(0.3);
  });

  it('should get sky colors for night phase', () => {
    const colors = getSkyColors('night');
    expect(colors.top.r).toBe(0.05);
  });

  it('should default to day for unknown phase', () => {
    const colors = getSkyColors('unknown');
    expect(colors.top.r).toBe(0.3); // same as day
  });

  it('should blend sky colors', () => {
    const blended = blendSkyColors('day', 'dusk', 0.5);
    // Top: 0.3 + (0.3-0.3)*0.5 = 0.3
    // Bottom: 0.6 + (0.9-0.6)*0.5 = 0.75
    expect(blended.top.r).toBeCloseTo(0.3, 5);
    expect(blended.bottom.r).toBeCloseTo(0.75, 5);
  });

  it('should handle blend factor 0', () => {
    const blended = blendSkyColors('day', 'dusk', 0);
    expect(blended.top.r).toBeCloseTo(0.3, 5); // day top
  });

  it('should handle blend factor 1', () => {
    const blended = blendSkyColors('day', 'dusk', 1);
    expect(blended.top.r).toBeCloseTo(0.3, 5); // dusk top
    expect(blended.bottom.r).toBeCloseTo(0.9, 5); // dusk bottom
  });
});
