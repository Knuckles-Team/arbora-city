// <GAME-NETWORKING-VOICE-R001>
// <GAME-NETWORKING-VOICE-R002>


/**
 * Voice stream — manages WebRTC-based voice communication with peers.
 * Initiates streams and handles incoming audio.
 */
export interface VoiceStreamInfo {
  /** Unique stream identifier. */
  streamId: string;
  /** Peer player ID. */
  peerId: number;
  /** Whether the stream is active. */
  active: boolean;
  /** Sample rate in Hz. */
  sampleRate: number;
}

export class VoiceStream {
  private streams: Map<string, VoiceStreamInfo> = new Map();
  private audioContext: AudioContext | null = null;
  private peerConnections: Map<string, RTCPeerConnection | null> = new Map();
  private localStream: MediaStream | null = null;

  constructor() {
    // Audio context is lazily initialized
  }

  /**
   * Initialize the local audio capture.
   * Returns a stream info if successful.
   */
  async initLocalStream(): Promise<VoiceStreamInfo | null> {
    try {
      this.audioContext = new AudioContext();
      this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const streamId = crypto.randomUUID();
      const info: VoiceStreamInfo = {
        streamId,
        peerId: 0,
        active: true,
        sampleRate: this.audioContext.sampleRate,
      };

      this.streams.set(streamId, info);
      return info;
    } catch {
      return null;
    }
  }

  /**
   * Initiate a voice stream with a peer.
   */
  async initiate(peerId: number, remoteStream?: MediaStream): Promise<string | null> {
    try {
      const peerConnection = new RTCPeerConnection();
      this.peerConnections.set(peerId.toString(), peerConnection);

      if (this.localStream) {
        this.localStream.getTracks().forEach((track) => {
          peerConnection.addTrack(track, this.localStream!);
        });
      }

      if (remoteStream) {
        // Set up remote track listener
        peerConnection.ontrack = (event) => {
          this.handleRemoteTrack(event.track, peerId);
        };
      }

      const streamId = crypto.randomUUID();
      const info: VoiceStreamInfo = {
        streamId,
        peerId,
        active: true,
        sampleRate: this.audioContext?.sampleRate ?? 48000,
      };

      this.streams.set(streamId, info);
      return streamId;
    } catch {
      return null;
    }
  }

  /**
   * Receive a voice stream from a peer.
   */
  receiveStream(peerId: number, remoteStream: MediaStream): void {
    const streamId = crypto.randomUUID();
    const info: VoiceStreamInfo = {
      streamId,
      peerId,
      active: true,
      sampleRate: 48000,
    };

    this.streams.set(streamId, info);

    // Set up remote track listener
    remoteStream.getTracks().forEach((track) => {
      this.handleRemoteTrack(track, peerId);
    });
  }

  private handleRemoteTrack(track: MediaStreamTrack, peerId: number): void {
    if (!this.audioContext) return;

    // Create an audio source from the remote track
    const source = this.audioContext.createMediaStreamSource(
      new MediaStream([track]),
    );

    const destination = this.audioContext.createMediaStreamDestination();
    source.connect(destination);

    // The audio data is available in the destination stream
    const streamKey = [...this.streams.keys()].find(k => this.streams.get(k)?.peerId === peerId);
    const info = streamKey === undefined ? undefined : this.streams.get(streamKey);
    if (info) {
      info.active = true;
      this.streams.set(info.streamId, info);
    }
  }

  /**
   * Stop and close a specific voice stream.
   */
  closeStream(streamId: string): void {
    const info = this.streams.get(streamId);
    if (!info) return;

    info.active = false;
    const pc = this.peerConnections.get(info.peerId.toString());
    if (pc) {
      pc.close();
      this.peerConnections.delete(info.peerId.toString());
    }
    this.streams.delete(streamId);
  }

  /**
   * Stop and close all voice streams.
   */
  closeAll(): void {
    for (const streamId of this.streams.keys()) {
      this.closeStream(streamId);
    }

    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
      this.localStream = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }

  /** Get all active streams. */
  getActiveStreams(): ReadonlyArray<VoiceStreamInfo> {
    return [...this.streams.values()].filter((s) => s.active);
  }

  /** Get a stream by ID. */
  getStream(streamId: string): VoiceStreamInfo | undefined {
    return this.streams.get(streamId);
  }
}
