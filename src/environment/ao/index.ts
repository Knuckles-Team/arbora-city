// GAME-ENVIRONMENT-AO — Ambient occlusion subsystem public API

export { AOTypeController, getAOTypeController } from './type';
export { setAOSTrength, getAOSTrength, clampAOSTrength } from './strength';
export { updateAOFrame, beginFrame, isUpdatedThisFrame } from './update';
