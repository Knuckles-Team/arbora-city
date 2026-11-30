// GAME-HUD-COMPASS-R002 — Compass direction markers
// GAME-HUD-COMPASS-R003 — Compass heading updates
// GAME-HUD-COMPASS-R004 — Compass objective markers
// spec: GAME-HUD-COMPASS-R002, GAME-HUD-COMPASS-R003, GAME-HUD-COMPASS-R004
import { describe, it, expect } from 'vitest';
import {
  getCompassDirections,
  getDirectionByLabel,
  isDirectionVisible,
} from '../../src/hud/compass/directions';
import {
  updateCompassHeading,
  getCardinalDirection,
} from '../../src/hud/compass/heading';
import {
  setObjectiveMarker,
  clearObjectiveMarker,
  getObjectiveAngle,
} from '../../src/hud/compass/marker';
import { createCompassState } from '../../src/hud/compass/render';
import type { CompassState, CompassDirection } from '../../src/hud/types';

// ── GAME-HUD-COMPASS-R002 — Compass direction markers ────────────────

describe('GAME-HUD-COMPASS-R002 — Compass direction markers', () => {
  let state: CompassState;

  beforeEach(() => {
    state = createCompassState();
  });

  describe('getCompassDirections', () => {
    it('should return a copy of all directions', () => {
      const result = getCompassDirections(state);
      expect(result).toHaveLength(4);
      expect(result).not.toBe(state.directions);
    });

    it('should return directions with correct labels', () => {
      const result = getCompassDirections(state);
      const labels = result.map((d) => d.label);
      expect(labels).toContain('N');
      expect(labels).toContain('S');
      expect(labels).toContain('E');
      expect(labels).toContain('W');
    });

    it('should return directions with correct angles', () => {
      const result = getCompassDirections(state);
      const dirMap = new Map(result.map((d) => [d.label, d.angle]));
      expect(dirMap.get('N')).toBe(0);
      expect(dirMap.get('E')).toBe(90);
      expect(dirMap.get('S')).toBe(180);
      expect(dirMap.get('W')).toBe(270);
    });

    it('should return directions with visible = true', () => {
      const result = getCompassDirections(state);
      result.forEach((d) => expect(d.visible).toBe(true));
    });

    it('should not allow mutation of returned array', () => {
      const result = getCompassDirections(state);
      result.length = 0;
      expect(state.directions).toHaveLength(4);
    });

    it('should return independent direction objects', () => {
      const result = getCompassDirections(state);
      const n = result.find((d) => d.label === 'N')!;
      n.visible = false;
      const refetch = getCompassDirections(state);
      const n2 = refetch.find((d) => d.label === 'N')!;
      expect(n2.visible).toBe(true);
    });

    it('should handle custom directions', () => {
      state.directions.push({ label: 'NE', angle: 45, visible: true });
      const result = getCompassDirections(state);
      expect(result).toHaveLength(5);
    });
  });

  describe('getDirectionByLabel', () => {
    it('should find N direction', () => {
      const dir = getDirectionByLabel(state, 'N');
      expect(dir).toBeDefined();
      expect(dir!.label).toBe('N');
      expect(dir!.angle).toBe(0);
    });

    it('should find E direction', () => {
      const dir = getDirectionByLabel(state, 'E');
      expect(dir).toBeDefined();
      expect(dir!.angle).toBe(90);
    });

    it('should find S direction', () => {
      const dir = getDirectionByLabel(state, 'S');
      expect(dir).toBeDefined();
      expect(dir!.angle).toBe(180);
    });

    it('should find W direction', () => {
      const dir = getDirectionByLabel(state, 'W');
      expect(dir).toBeDefined();
      expect(dir!.angle).toBe(270);
    });

    it('should be case-insensitive', () => {
      const nLower = getDirectionByLabel(state, 'n');
      const nUpper = getDirectionByLabel(state, 'N');
      expect(nLower).toBeDefined();
      expect(nUpper).toBeDefined();
      expect(nLower!.label).toBe(nUpper!.label);
    });

    it('should return null for unknown label', () => {
      const dir = getDirectionByLabel(state, 'X');
      expect(dir).toBeNull();
    });

    it('should return independent copy of direction', () => {
      const dir = getDirectionByLabel(state, 'N')!;
      dir.label = 'CHANGED';
      const refetch = getDirectionByLabel(state, 'N');
      expect(refetch!.label).toBe('N');
    });
  });

  describe('isDirectionVisible', () => {
    it('should return true for visible directions', () => {
      expect(isDirectionVisible(state, 'N')).toBe(true);
      expect(isDirectionVisible(state, 'E')).toBe(true);
      expect(isDirectionVisible(state, 'S')).toBe(true);
      expect(isDirectionVisible(state, 'W')).toBe(true);
    });

    it('should return false for hidden direction', () => {
      state.directions[0].visible = false;
      expect(isDirectionVisible(state, 'N')).toBe(false);
    });

    it('should return false for unknown direction', () => {
      expect(isDirectionVisible(state, 'X')).toBe(false);
    });

    it('should be case-insensitive', () => {
      expect(isDirectionVisible(state, 'n')).toBe(true);
    });

    it('should handle custom directions', () => {
      state.directions.push({ label: 'NE', angle: 45, visible: true });
      expect(isDirectionVisible(state, 'NE')).toBe(true);
    });

    it('should handle custom direction with visible = false', () => {
      state.directions.push({ label: 'NE', angle: 45, visible: false });
      expect(isDirectionVisible(state, 'NE')).toBe(false);
    });

    it('should work after updating heading', () => {
      updateCompassHeading(state, 45);
      expect(isDirectionVisible(state, 'N')).toBe(true);
    });
  });
});

// ── GAME-HUD-COMPASS-R003 — Compass heading updates ──────────────────

describe('GAME-HUD-COMPASS-R003 — Compass heading updates', () => {
  let state: CompassState;

  beforeEach(() => {
    state = createCompassState();
  });

  describe('updateCompassHeading', () => {
    it('should set heading from camera rotation', () => {
      updateCompassHeading(state, 45);
      expect(state.heading).toBe(45);
    });

    it('should normalize positive rotation to 0-360', () => {
      updateCompassHeading(state, 360);
      expect(state.heading).toBe(0);
    });

    it('should normalize rotation above 360', () => {
      updateCompassHeading(state, 400);
      expect(state.heading).toBe(40);
    });

    it('should normalize negative rotation', () => {
      updateCompassHeading(state, -90);
      expect(state.heading).toBe(270);
    });

    it('should normalize large negative rotation', () => {
      updateCompassHeading(state, -400);
      expect(state.heading).toBe(320);
    });

    it('should normalize exact negative multiples', () => {
      updateCompassHeading(state, -360);
      expect(state.heading).toBe(0);
    });

    it('should set visible to true', () => {
      state.visible = false;
      updateCompassHeading(state, 0);
      expect(state.visible).toBe(true);
    });

    it('should return the same state reference', () => {
      const result = updateCompassHeading(state, 0);
      expect(result).toBe(state);
    });

    it('should handle zero rotation', () => {
      updateCompassHeading(state, 0);
      expect(state.heading).toBe(0);
    });

    it('should handle 180 rotation', () => {
      updateCompassHeading(state, 180);
      expect(state.heading).toBe(180);
    });

    it('should handle 270 rotation', () => {
      updateCompassHeading(state, 270);
      expect(state.heading).toBe(270);
    });

    it('should handle very large rotation values', () => {
      updateCompassHeading(state, 1080);
      expect(state.heading).toBe(0);
    });

    it('should preserve other state properties', () => {
      state.objectiveMarker = { label: '*', angle: 90, visible: true };
      updateCompassHeading(state, 45);
      expect(state.objectiveMarker).toEqual({ label: '*', angle: 90, visible: true });
    });
  });

  describe('getCardinalDirection', () => {
    it('should return N for heading near 0', () => {
      expect(getCardinalDirection(0)).toBe('N');
      expect(getCardinalDirection(22)).toBe('N');
    });

    it('should return NE for heading near 45', () => {
      expect(getCardinalDirection(45)).toBe('NE');
    });

    it('should return E for heading near 90', () => {
      expect(getCardinalDirection(90)).toBe('E');
    });

    it('should return SE for heading near 135', () => {
      expect(getCardinalDirection(135)).toBe('SE');
    });

    it('should return S for heading near 180', () => {
      expect(getCardinalDirection(180)).toBe('S');
    });

    it('should return SW for heading near 225', () => {
      expect(getCardinalDirection(225)).toBe('SW');
    });

    it('should return W for heading near 270', () => {
      expect(getCardinalDirection(270)).toBe('W');
    });

    it('should return NW for heading near 315', () => {
      expect(getCardinalDirection(315)).toBe('NW');
    });

    it('should return N for 360 (same as 0)', () => {
      expect(getCardinalDirection(360)).toBe('N');
    });

    it('should return N for 359 (close to 360)', () => {
      expect(getCardinalDirection(359)).toBe('N');
    });

    it('should handle heading of 112 (between E and SE) → E', () => {
      // 112 / 45 = 2.488, Math.round(2.488) = 2 → 'E'
      expect(getCardinalDirection(112)).toBe('E');
    });
  });
});

// ── GAME-HUD-COMPASS-R004 — Compass objective markers ────────────────

describe('GAME-HUD-COMPASS-R004 — Compass objective markers', () => {
  let state: CompassState;

  beforeEach(() => {
    state = createCompassState();
  });

  describe('setObjectiveMarker', () => {
    it('should set objective marker with angle', () => {
      setObjectiveMarker(state, 45);
      expect(state.objectiveMarker).toBeDefined();
      expect(state.objectiveMarker!.label).toBe('*');
      expect(state.objectiveMarker!.angle).toBe(45);
      expect(state.objectiveMarker!.visible).toBe(true);
    });

    it('should update existing marker', () => {
      setObjectiveMarker(state, 0);
      setObjectiveMarker(state, 90);
      expect(state.objectiveMarker!.angle).toBe(90);
    });

    it('should work at angle boundaries', () => {
      setObjectiveMarker(state, 0);
      expect(state.objectiveMarker!.angle).toBe(0);
      setObjectiveMarker(state, 360);
      expect(state.objectiveMarker!.angle).toBe(360);
    });

    it('should handle negative angles', () => {
      setObjectiveMarker(state, -45);
      expect(state.objectiveMarker!.angle).toBe(-45);
    });

    it('should return the same state reference', () => {
      const result = setObjectiveMarker(state, 45);
      expect(result).toBe(state);
    });

    it('should set visible to true', () => {
      setObjectiveMarker(state, 180);
      expect(state.objectiveMarker!.visible).toBe(true);
    });

    it('should overwrite previous objective marker', () => {
      setObjectiveMarker(state, 10);
      setObjectiveMarker(state, 20);
      expect(state.objectiveMarker!.angle).toBe(20);
      expect(state.objectiveMarker!.label).toBe('*');
    });

    it('should preserve other state properties', () => {
      state.heading = 45;
      setObjectiveMarker(state, 90);
      expect(state.heading).toBe(45);
      expect(state.objectiveMarker!.angle).toBe(90);
    });
  });

  describe('clearObjectiveMarker', () => {
    it('should clear the objective marker', () => {
      setObjectiveMarker(state, 45);
      clearObjectiveMarker(state);
      expect(state.objectiveMarker).toBeNull();
    });

    it('should do nothing when marker is already null', () => {
      expect(state.objectiveMarker).toBeNull();
      clearObjectiveMarker(state);
      expect(state.objectiveMarker).toBeNull();
    });

    it('should return the same state reference', () => {
      setObjectiveMarker(state, 45);
      const result = clearObjectiveMarker(state);
      expect(result).toBe(state);
    });

    it('should preserve other state properties', () => {
      state.heading = 90;
      setObjectiveMarker(state, 45);
      clearObjectiveMarker(state);
      expect(state.heading).toBe(90);
    });
  });

  describe('getObjectiveAngle', () => {
    it('should return the relative angle', () => {
      state.heading = 0;
      const angle = getObjectiveAngle(state, 90);
      expect(angle).toBe(90);
    });

    it('should normalize angle to -180 to 180', () => {
      state.heading = 0;
      const angle = getObjectiveAngle(state, 270);
      expect(angle).toBe(-90);
    });

    it('should return negative when objective is to the right', () => {
      state.heading = 0;
      const angle = getObjectiveAngle(state, 315);
      expect(angle).toBe(-45);
    });

    it('should return positive when objective is to the left', () => {
      state.heading = 0;
      const angle = getObjectiveAngle(state, 45);
      expect(angle).toBe(45);
    });

    it('should handle exact 180 difference', () => {
      state.heading = 0;
      const angle = getObjectiveAngle(state, 180);
      expect(angle).toBe(180);
    });

    it('should account for non-zero heading', () => {
      state.heading = 45;
      const angle = getObjectiveAngle(state, 90);
      expect(angle).toBe(45);
    });

    it('should return 0 when objective aligns with heading', () => {
      state.heading = 90;
      const angle = getObjectiveAngle(state, 90);
      expect(angle).toBe(0);
    });

    it('should normalize over-360 angles', () => {
      state.heading = 0;
      const angle = getObjectiveAngle(state, 540);
      expect(angle).toBe(180);
    });

    it('should handle negative objective angle', () => {
      state.heading = 0;
      const angle = getObjectiveAngle(state, -90);
      expect(angle).toBe(-90);
    });

    it('should handle large angle differences', () => {
      state.heading = 10;
      const angle = getObjectiveAngle(state, 350);
      expect(angle).toBe(-20);
    });
  });
});
