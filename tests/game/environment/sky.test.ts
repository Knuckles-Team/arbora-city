import { describe, it, expect } from 'vitest';
import { SkyManager } from '../../../src/game/environment/sky/sky';

describe('GAME-ENVIRONMENT-SKY-R001 — Skybox', () => {
  it('should set skybox based on time', () => {
    const manager = new SkyManager();
    const data = manager.setSkybox(0.5);
    expect(data.topColor).toBeDefined();
    expect(data.horizonColor).toBeDefined();
  });

  it('should have night sky', () => {
    const manager = new SkyManager();
    const data = manager.setSkybox(0);
    expect(data.topColor).toBe('#0a0a2e');
  });
});

describe('GAME-ENVIRONMENT-SKY-R002 — Sky colors', () => {
  it('should return sky colors', () => {
    const manager = new SkyManager();
    const colors = manager.getSkyColors(0.5);
    expect(colors.top).toBeDefined();
    expect(colors.horizon).toBeDefined();
    expect(colors.bottom).toBeDefined();
  });

  it('should have different colors for day and night', () => {
    const manager = new SkyManager();
    const dayColors = manager.getSkyColors(0.5);
    const nightColors = manager.getSkyColors(0);
    expect(dayColors.top).not.toBe(nightColors.top);
  });
});

describe('GAME-ENVIRONMENT-SKY-R003 — Sun position', () => {
  it('should position sun during day', () => {
    const manager = new SkyManager();
    const data = manager.setSkybox(0.5);
    expect(data.sunX).toBeGreaterThan(0);
    expect(data.sunY).toBeGreaterThan(0);
  });
});

describe('GAME-ENVIRONMENT-SKY-R004 — Stars', () => {
  it('should render stars at night', () => {
    const manager = new SkyManager();
    const stars = manager.getStarData(0);
    expect(stars.length).toBeGreaterThan(0);
  });

  it('should not render stars during day', () => {
    const manager = new SkyManager();
    const stars = manager.getStarData(0.5);
    expect(stars.length).toBe(0);
  });
});

describe('GAME-ENVIRONMENT-SKY-R005 — Clouds', () => {
  it('should render clouds', () => {
    const manager = new SkyManager();
    const clouds = manager.getCloudData(0.5);
    expect(clouds.length).toBeGreaterThan(0);
  });

  it('should have multiple cloud layers', () => {
    const manager = new SkyManager();
    const clouds = manager.getCloudData(0.5);
    expect(clouds.length).toBe(3);
  });
});
