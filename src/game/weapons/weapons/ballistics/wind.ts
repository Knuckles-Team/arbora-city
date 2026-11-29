// GAME-WEAPONS-BALLISTICS-R007

let windDirection = 0;
let windStrength = 0;

export function setWind(direction: number, strength: number): void {
  windDirection = direction;
  windStrength = Math.max(0, strength);
}

export function getWind(): { direction: number; strength: number } {
  return { direction: windDirection, strength: windStrength };
}

export function calculateWindDrift(timeOfFlight: number): number {
  if (windStrength <= 0) return 0;
  return windStrength * timeOfFlight * timeOfFlight * 0.01;
}
