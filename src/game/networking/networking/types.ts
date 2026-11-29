// <GAME-NETWORKING-R001> — Core networking types
// <GAME-NETWORKING-R002> — Message types
// <GAME-NETWORKING-R003> — Message types
// <GAME-NETWORKING-R004> — Message types

/** Message types supported by the game networking layer. */
export const MessageType = {
  /** Reliable message requiring acknowledgment. */
  Reliable: 0,
  /** Unreliable message, no acknowledgment. */
  Unreliable: 1,
  /** State update from server. */
  StateUpdate: 2,
  /** Event notification. */
  Event: 3,
  /** Heartbeat / ping. */
  Heartbeat: 4,
  /** Client action input. */
  ClientAction: 5,
  /** Connection management. */
  Connection: 6,
  /** Voice payload. */
  Voice: 7,
  /** NAT / ICE signaling. */
  Signaling: 8,
} as const;
export type MessageType = (typeof MessageType)[keyof typeof MessageType];

/** A serialized game message. */
export interface GameMessage {
  type: MessageType;
  /** Monotonically increasing sequence number (per stream). */
  sequenceNumber: number;
  /** Sender identifier. */
  senderId: number;
  /** Tick at which this message was generated. */
  tick: number;
  /** Payload (may be compressed). */
  payload: Uint8Array;
  /** Whether the message was compressed. */
  compressed: boolean;
  /** Priority level (0 = highest, 7 = lowest). */
  priority: number;
}

/** WebSocket connection state. */
export const ConnectionState = {
  Disconnected: 0,
  Connecting: 1,
  Connected: 2,
  Disconnecting: 3,
  Error: 4,
} as const;
export type ConnectionState = (typeof ConnectionState)[keyof typeof ConnectionState];

/** Quality metrics for a connection. */
export interface ConnectionQuality {
  /** Average round-trip latency in ms. */
  latencyMs: number;
  /** Packet loss rate 0–1. */
  packetLossRate: number;
  /** Jitter in ms. */
  jitterMs: number;
  /** Bandwidth estimate in bytes per second. */
  bandwidthBps: number;
}

/** NAT type classification. */
export const NatType = {
  Unknown: 0,
  Open: 1,
  Moderate: 2,
  Strict: 3,
} as const;
export type NatType = (typeof NatType)[keyof typeof NatType];

/** Voice activation mode. */
export const VoiceActivationMode = {
  PushToTalk: 0,
  VoiceActivated: 1,
} as const;
export type VoiceActivationMode = (typeof VoiceActivationMode)[keyof typeof VoiceActivationMode];

/** Connection quality rating. */
export const QualityRating = {
  Excellent: 0,
  Good: 1,
  Fair: 2,
  Poor: 3,
} as const;
export type QualityRating = (typeof QualityRating)[keyof typeof QualityRating];

/** ICE candidate for NAT traversal. */
export interface IceCandidate {
  /** SDP line string. */
  candidate: string;
  /** Medium name (e.g. "0"). */
  medium: string;
  /** Ice candidate component (1 = rtp, 2 = rtcp). */
  component: number;
}

/** ICE offer / answer. */
export interface IceOffer {
  type: 'offer';
  sdp: string;
  candidates: IceCandidate[];
}

export interface IceAnswer {
  type: 'answer';
  sdp: string;
  candidates: IceCandidate[];
}

/** Reconnection backoff config. */
export interface BackoffConfig {
  /** Initial delay in ms. */
  initialDelay: number;
  /** Maximum delay in ms. */
  maxDelay: number;
  /** Multiplier applied each retry. */
  multiplier: number;
}

/** Bandwidth throttle config. */
export interface BandwidthConfig {
  /** Maximum outgoing bytes per second. */
  maxBytesPerSecond: number;
  /** Burst allowance in bytes. */
  burstBytes: number;
}
