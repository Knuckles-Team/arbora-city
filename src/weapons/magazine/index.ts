// GAME-WEAPONS-MAGAZINE — Public API

export {
  getMagazineCapacity,
  defineMagazine,
  initMagazine,
  getMagazine,
  registerMagazine,
} from './define.js';
export {
  trackMagazineAmmo,
  getMagazineAmmo,
  getReserveAmmo,
  getMagazinePercent,
  refillFromReserve,
  addReserveAmmo,
} from './track.js';
export { showMagazineHud, type AmmoDisplayData } from './hud.js';
export { swapMagazines, replaceMagazine } from './swap.js';
