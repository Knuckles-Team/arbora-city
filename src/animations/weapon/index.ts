// GAME-ANIMATIONS-WEAPON/index.ts — Public API for weapon animations

export { calculateSway, getSwayParams } from './sway.js';
export { playWeaponDraw, getDrawAnimation } from './draw.js';
export { playWeaponFire, isFiring } from './fire.js';
export { playWeaponReload, getReloadAnimation, isReloading } from './reload.js';
export { playWeaponReady, getReadyAnimation } from './ready.js';
export { playWeaponHolster, getHolsterAnimation } from './holster.js';
export { syncMuzzleFlash, triggerMuzzleFlash, hookCore } from './sync.js';
export { getReloadConfig, blendReload, tickReload } from './blend.js';
