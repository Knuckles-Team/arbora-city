// Health bar HUD subsystem public API
// GAME-HUD-HEALTH

export { renderHealthBar, type HealthBarRenderOptions } from './render';
export { updateHealthBar, type HealthUpdateOptions, createHealthState } from './update';
export { changeHealthBarColor, type ColorChangeOptions, getColorForHealth } from './color';
export { animateHealthDecrease, type DecreaseOptions, tickHealthDecrease } from './decrease';
export { pulseHealthBar, type PulseOptions, getPulseAlpha } from './pulse';
export { toggleHealthBarVisibility, setHealthBarVisibility } from './toggle';
