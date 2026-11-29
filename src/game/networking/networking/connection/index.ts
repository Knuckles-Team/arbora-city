// GAME-NETWORKING-CONNECTION — Connection management module
// Re-exports: state, lost, restored, reconnect, quality

export { ConnectionStateTracker } from './state.js';

export { ConnectionLostHandler, ConnectionLostReason, type ConnectionLostEvent } from './lost.js';

export { ConnectionRestoredHandler, type ConnectionRestoredEvent } from './restored.js';

export { ReconnectAttempter, type ReconnectAttempt } from './reconnect.js';

export { ConnectionQualityEstimator } from './quality.js';
