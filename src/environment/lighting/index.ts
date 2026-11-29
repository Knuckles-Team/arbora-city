// <GAME-ENVIRONMENT-LIGHTING> — Lighting system public API

export { setGlobalLighting, getGlobalLighting } from './global.js';
export { setAmbientLighting, getAmbientLighting } from './ambient.js';
export { addPointLight, getPointLights } from './point.js';
export { removePointLight } from './remove.js';
export { setLightColor } from './color.js';
export { setLightIntensity } from './intensity.js';
export { toggleAllLights } from './toggle.js';
export type { LightConfig, LightType, Color3, Position3 } from '../types.js';
