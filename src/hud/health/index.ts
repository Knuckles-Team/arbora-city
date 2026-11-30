// Health bar HUD subsystem public API
// GAME-HUD-HEALTH

export { renderHealthBar, HealthBarRenderOptions } from './render.ts';
export { updateHealthBar, HealthUpdateOptions, createHealthState } from './update.ts';
export { changeHealthBarColor, ColorChangeOptions, getColorForHealth } from './color.ts';
export { animateHealthDecrease, DecreaseOptions, tickHealthDecrease } from './decrease.ts';
export { pulseHealthBar, PulseOptions, getPulseAlpha } from './pulse.ts';
export { toggleHealthBarVisibility, setHealthBarVisibility } from './toggle.ts';
