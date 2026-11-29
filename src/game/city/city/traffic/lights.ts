// GAME-CITY-TRAFFIC-R004

/** Traffic light states. */
export const LightState = {
  Green: 0,
  Yellow: 1,
  Red: 2,
} as const;
export type LightState = (typeof LightState)[keyof typeof LightState];

/** A traffic light at an intersection. */
export interface TrafficLight {
  /** Tile index of the intersection. */
  tileIndex: number;
  /** Current light state. */
  state: LightState;
  /** Time spent in current state (ticks). */
  elapsed: number;
  /** Duration of current state (ticks). */
  duration: number;
  /** Orientation: 'vertical' or 'horizontal'. */
  orientation: 'vertical' | 'horizontal';
}

/** Default durations in ticks. */
const DURATION_GREEN = 20;
const DURATION_YELLOW = 5;
const DURATION_RED = 20;

/**
 * Create traffic lights at all intersections.
 * Alternating vertical and horizontal control.
 */
export function createTrafficLights(map: { width: number; height: number; isRoad: Uint8Array }): TrafficLight[] {
  const lights: TrafficLight[] = [];
  const spacing = 8;

  // Place lights at every major intersection
  for (let y = 0; y < map.height; y += spacing * 2) {
    for (let x = 0; x < map.width; x += spacing * 2) {
      const idx = y * map.width + x;
      if (map.isRoad[idx]) {
        const isVertical = ((x / spacing + y / spacing) % 2) === 0;
        lights.push({
          tileIndex: idx,
          state: isVertical ? LightState.Green : LightState.Red,
          elapsed: 0,
          duration: DURATION_GREEN,
          orientation: isVertical ? 'vertical' : 'horizontal',
        });
      }
    }
  }

  return lights;
}

/**
 * Update all traffic lights by one tick.
 * Advances state transitions.
 */
export function updateTrafficLights(lights: TrafficLight[]): void {
  for (const light of lights) {
    light.elapsed++;

    if (light.elapsed >= light.duration) {
      light.elapsed = 0;

      // Transition: Green -> Yellow -> Red -> Green
      switch (light.state) {
        case LightState.Green:
          light.state = LightState.Yellow;
          light.duration = DURATION_YELLOW;
          break;
        case LightState.Yellow:
          light.state = LightState.Red;
          light.duration = DURATION_RED;
          if (light.orientation === 'vertical') {
            light.orientation = 'horizontal';
          } else {
            light.orientation = 'vertical';
          }
          break;
        case LightState.Red:
          light.state = LightState.Green;
          light.duration = DURATION_GREEN;
          break;
      }
    }
  }
}

/** Check if a light at a tile is green. */
export function isLightGreen(lights: TrafficLight[], tileIndex: number): boolean {
  const light = lights.find((l) => l.tileIndex === tileIndex);
  return light !== undefined && light.state === LightState.Green;
}
