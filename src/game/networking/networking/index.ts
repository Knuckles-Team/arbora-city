// <GAME-NETWORKING-R001> — Main networking public API
// <GAME-NETWORKING-LATENCY-R001> — Re-exports latency types
// <GAME-NETWORKING-VOICE-R001> — Re-exports voice types
// <GAME-NETWORKING-NAT-R001> — Re-exports NAT types
// <GAME-NETWORKING-BANDWIDTH-R001> — Re-exports bandwidth types
// <GAME-NETWORKING-CONNECTION-R001> — Re-exports connection types
// <GAME-NETWORKING-RECONNECT-R001> — Re-exports reconnect types
// <GAME-NETWORKING-NAT-PUNCH-R001> — Re-exports NAT punch types
// <GAME-NETWORKING-VOICE-ACT-R001> — Re-exports voice activation types

export {
  MessageType,
  ConnectionState,
  type ConnectionQuality,
  QualityRating,
  NatType,
  VoiceActivationMode,
  type IceCandidate,
  type IceOffer,
  type IceAnswer,
  type BackoffConfig,
  type BandwidthConfig,
} from './types.js';

export type { GameMessage } from './types.js';

export { Connection } from './connection.js';
export { serialize } from './serialize.js';
export { deserialize, DeserializeError } from './deserialize.js';
export { ReliableSender } from './reliable.js';
export { UnreliableSender } from './unreliable.js';
export { MessageOrderer } from './ordering.js';
export { PacketLossDetector } from './loss.js';
export { Retransmitter, type RetransmitEntry } from './retransmit.js';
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
export { VoiceChannelManager, type VoiceChannel } from './voice/channel.js';
export { PushToTalk } from './voice/ptt.js';
export { MuteControl } from './voice/mute.js';
export { VoiceSpatializer } from './voice/spatial.js';
export { VoiceActivityDetector } from './voice/vad.js';
export { VoiceVolumeController } from './voice/volume.js';
export { EchoCanceller } from './voice/echo.js';

// NAT module
export { StunDiscoverer } from './nat/stun.js';
export { CandidateGatherer } from './nat/gather.js';
export { IceOfferCreator } from './nat/offer.js';
export { IceAnswerHandler } from './nat/answer.js';
export { P2PConnection } from './nat/p2p.js';
export { TurnRelay } from './nat/turn.js';
export { ConnectionQualityMonitor } from './nat/quality.js';
export { ConnectionDropHandler } from './nat/drop.js';

// Bandwidth module
export { DeltaEncoder } from './bandwidth/delta.js';
export { BandwidthCompressor } from './bandwidth/compress.js';
export { BandwidthDecompressor } from './bandwidth/decompress.js';
export { BandwidthThrottler } from './bandwidth/throttle.js';
export { MessagePriorityQueue } from './bandwidth/priority.js';
export { ValueQuantizer } from './bandwidth/quantize.js';
export { MessageBatcher } from './bandwidth/batch.js';
export { BandwidthMonitor } from './bandwidth/monitor.js';

// Lag compensation module
export { StateRewinder } from './lagcomp/rewind.js';
export { HitCorrection } from './lagcomp/hit.js';
export { AimCorrection } from './lagcomp/aim.js';
export { StateHistory } from './lagcomp/history.js';
export { StateHistoryClear } from './lagcomp/clear.js';

// Bandwidth optimization module
export { OptimizationCompressor } from './bandwidth-opt/compress.js';
export { OptimizedDelta } from './bandwidth-opt/delta.js';
export { MessageBatch } from './bandwidth-opt/batch.js';
export { BandwidthThrottle } from './bandwidth-opt/throttle.js';
export { MessagePrioritizer } from './bandwidth-opt/priority.js';

// Connection module
export { ConnectionStateTracker } from './connection/state.js';
export { ConnectionLostHandler } from './connection/lost.js';
export { ConnectionRestoredHandler } from './connection/restored.js';
export { ReconnectAttempter } from './connection/reconnect.js';
export { ConnectionQualityEstimator } from './connection/quality.js';

// Reconnection module
export { ReconnectInitiator } from './reconnect/initiate.js';
export { ExponentialBackoff } from './reconnect/backoff.js';
export { EventQueue } from './reconnect/queue.js';
export { StateSyncOnReconnect } from './reconnect/sync.js';

// NAT punchthrough module
export { NatTypeDetector } from './nat-punch/detect.js';
export { PunchthroughProtocol } from './nat-punch/punch.js';
export { HolepunchOpener } from './nat-punch/hole.js';

// Voice activation module
export { ActivationTypeSetter } from './voice-activation/type.js';
export { ThresholdSetter } from './voice-activation/threshold.js';
export { VoiceActivationToggle } from './voice-activation/toggle.js';
