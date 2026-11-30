// GAME-ENVIRONMENT-AO — Ambient occlusion subsystem public API

export { AOTypeController, getAOTypeController } from './type.ts';
export { setAOSTrength, getAOSTrength, clampAOSTrength } from './strength.ts';
export { updateAOFrame, beginFrame, isUpdatedThisFrame } from './update.ts';
