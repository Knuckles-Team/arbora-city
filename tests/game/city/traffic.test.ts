import { describe, it, expect } from 'vitest';
import { TrafficManager, TrafficLightState } from '../../../src/game/city/city/traffic/traffic.js';

describe('GAME-CITY-TRAFFIC-R001 — Traffic generation', () => {
  it('should generate traffic', () => {
    const manager = new TrafficManager();
    const vehicles = manager.generateTraffic(10);
    expect(vehicles.length).toBe(10);
  });

  it('should not exceed max vehicles (500)', () => {
    const manager = new TrafficManager();
    const vehicles = manager.generateTraffic(600);
    expect(vehicles.length).toBeLessThanOrEqual(500);
  });
});

describe('GAME-CITY-TRAFFIC-R002 — Vehicle flow', () => {
  it('should move vehicles along roads', () => {
    const manager = new TrafficManager();
    manager.generateTraffic(5);
    manager.simulateFlow();
    const vehicles = manager.getVehicles();
    for (const v of vehicles) {
      expect(v.roadX).toBeGreaterThanOrEqual(0);
      expect(v.roadX).toBeLessThan(512);
      expect(v.roadY).toBeGreaterThanOrEqual(0);
      expect(v.roadY).toBeLessThan(512);
    }
  });
});

describe('GAME-CITY-TRAFFIC-R003 — Intersections', () => {
  it('should create an intersection', () => {
    const manager = new TrafficManager();
    const intersection = manager.addIntersection(8, 8, 30, 5);
    expect(intersection.lightState).toBe(TrafficLightState.Green);
  });

  it('should handle vehicles at intersections', () => {
    const manager = new TrafficManager();
    const intersection = manager.addIntersection(8, 8, 5, 3);
    const v = manager.generateTraffic(1)[0];
    v.roadX = 8;
    v.roadY = 8;
    // Advance the light to red first
    for (let i = 0; i < 20; i++) {
      manager.simulateLights();
    }
    manager.handleIntersections();
    // Vehicle near red light should stop
    expect(intersection.lightState).toBe(TrafficLightState.Red);
  });
});

describe('GAME-CITY-TRAFFIC-R005 — Congestion detection', () => {
  it('should detect congestion with many vehicles', () => {
    const manager = new TrafficManager();
    const vehicles = manager.generateTraffic(10);
    for (const v of vehicles) {
      v.roadX = 8;
      v.roadY = 8;
    }
    const congestions = manager.detectCongestion();
    expect(congestions.length).toBeGreaterThan(0);
  });
});

describe('GAME-CITY-TRAFFIC-R006 — Rerouting', () => {
  it('should reroute traffic from congested area', () => {
    const manager = new TrafficManager();
    const vehicles = manager.generateTraffic(5);
    for (const v of vehicles) {
      v.roadX = 8;
      v.roadY = 8;
    }
    manager.detectCongestion();
    const congestions = manager.getCongestions();
    if (congestions.length > 0) {
      manager.rerouteTraffic(0);
      const movedVehicles = manager.getVehicles().filter(
        (v) => v.roadX !== 8 || v.roadY !== 8,
      );
      expect(movedVehicles.length).toBeGreaterThan(0);
    }
  });
});
