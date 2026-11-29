// GAME-NETWORKING-CONNECTION — Connection management module
// Re-exports: state, lost, restored, reconnect, quality

export { ConnectionStateTracker } from './state.js';
export type { ConnectionStateTracker } from './state.js';

export { ConnectionLostHandler, ConnectionLostReason, ConnectionLostEvent } from './lost.js';
export type { ConnectionLostEvent, ConnectionLostReason } from './lost.js';

export { ConnectionRestoredHandler, ConnectionRestoredEvent } from './restored.js';
export type { ConnectionRestoredEvent } from './restored.js';

export { ReconnectAttempter, ReconnectAttempt } from './reconnect.js';
export type { ReconnectAttempt } from './reconnect.js';

export { ConnectionQualityEstimator } from './quality.js';
export type { ConnectionQualityEstimator } from './quality.js';
