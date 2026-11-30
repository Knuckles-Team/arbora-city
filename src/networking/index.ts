// <SPEC-GAME-NETWORKING-R001> — Main networking public API
// <SPEC-GAME-NETWORKING-LATENCY-R001> — Re-exports latency types
// <SPEC-GAME-NETWORKING-VOICE-R001> — Re-exports voice types
// <SPEC-GAME-NETWORKING-BANDWIDTH-R001> — Re-exports bandwidth types
// <SPEC-GAME-NETWORKING-CONNECTION-R001> — Re-exports connection types

export {
  MessageType,
  ConnectionState,
  ConnectionQuality,
  QualityRating,
  NatType,
  VoiceActivationMode,
  IceCandidate,
  IceOffer,
  IceAnswer,
  BackoffConfig,
  BandwidthConfig,
} from './types.js';

export type { GameMessage } from './types.js';

export { Connection } from './connection.js';
export { serialize } from './serialize.js';
export { deserialize, DeserializeError } from './deserialize.js';
export { ReliableSender } from './reliable.js';
export { UnreliableSender } from './unreliable.js';
export { MessageOrderer } from './ordering.js';
export { PacketLossDetector } from './loss.js';
export { Retransmitter, RetransmitEntry } from './retransmit.js';
export { compress, decompress } from './compress.js';
export { GracefulDisconnect } from './disconnect.js';

// Latency module
export { ClientPredictor } from './latency/predict.js';
export { StateReconciler } from './latency/reconcile.js';
export { StateRollback } from './latency/rollback.js';
export { ActionReplayer } from './latency/replay.js';
export { StateInterpolator } from './latency/interpolate.js';
export { LatencyMeasurer } from './latency/measure.js';
export { PredictionAdjuster } from './latency/adjust.js';

// Voice module
export { VoiceStream } from './voice/stream.js';
export { VoiceChannel } from './voice/channel.js';
export { PushToTalk } from './voice/ptt.js';
export { MuteControl } from './voice/mute.js';
export { VoiceSpatializer } from './voice/spatial.js';
export { VoiceActivityDetector } from './voice/vad.js';
export { VoiceVolumeController } from './voice/volume.js';
export { EchoCanceller } from './voice/echo.js';

// Bandwidth module
export { DeltaEncoder } from './bandwidth/delta.js';
export { BandwidthCompressor } from './bandwidth/compress.js';
export { BandwidthDecompressor } from './bandwidth/decompress.js';
export { BandwidthThrottler } from './bandwidth/throttle.js';
export { MessagePriorityQueue } from './bandwidth/priority.js';
export { ValueQuantizer } from './bandwidth/quantize.js';
export { MessageBatcher } from './bandwidth/batch.js';
export { BandwidthMonitor } from './bandwidth/monitor.js';

// Connection module
export { ConnectionStateTracker } from './connection/state.js';
export { ConnectionLostHandler } from './connection/lost.js';
export { ConnectionRestoredHandler } from './connection/restored.js';
export { ReconnectAttempter } from './connection/reconnect.js';
export { ConnectionQualityEstimator } from './connection/quality.js';
