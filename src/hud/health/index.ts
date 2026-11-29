// Health bar HUD subsystem public API
// GAME-HUD-HEALTH

export { renderHealthBar, HealthBarRenderOptions } from './render';
export { updateHealthBar, HealthUpdateOptions, createHealthState } from './update';
export { changeHealthBarColor, ColorChangeOptions, getColorForHealth } from './color';
export { animateHealthDecrease, DecreaseOptions, tickHealthDecrease } from './decrease';
export { pulseHealthBar, PulseOptions, getPulseAlpha } from './pulse';
export { toggleHealthBarVisibility, setHealthBarVisibility } from './toggle';
