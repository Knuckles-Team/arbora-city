// GAME-MECHANICS-CORE — Public API re-exports

export { createGameState, getInitialState, type GameState } from './state.js';
export { updateGameState } from './update.js';
export { pauseGame } from './pause.js';
export { resumeGame } from './resume.js';
export { endGameSession } from './end.js';
export { resetGameState } from './reset.js';
export { getElapsedTime, getElapsedSeconds, formatElapsedTime } from './time.js';
export { saveGameState, loadGameState } from './save.js';
