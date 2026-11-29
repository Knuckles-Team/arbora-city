// <GAME-NETWORKING-R001>
// <GAME-NETWORKING-CONNECTION-R001>

import { deserialize } from './deserialize.js';
import { ConnectionState, type GameMessage, type ConnectionQuality } from './types.js';

/**
 * Manages a WebSocket connection to the game server.
 * Wraps a WebSocket with connection lifecycle management.
 */
export class Connection {
  private _state: ConnectionState = ConnectionState.Disconnected;
  private socket: WebSocket | null = null;
  private url: string;
  private readonly onMessage: (msg: GameMessage) => void;
  private readonly onStateChange: (state: ConnectionState) => void;
  private readonly onQualityChange: (quality: ConnectionQuality) => void;
  private readonly onConnect: () => void;
  private readonly onDisconnect: (code: number, reason: string) => void;

  constructor(options: {
    url: string;
    onMessage?: (msg: GameMessage) => void;
    onStateChange?: (state: ConnectionState) => void;
    onQualityChange?: (quality: ConnectionQuality) => void;
    onConnect?: () => void;
    onDisconnect?: (code: number, reason: string) => void;
  }) {
    this.url = options.url;
    this.onMessage = options.onMessage ?? (() => {});
    this.onStateChange = options.onStateChange ?? (() => {});
    this.onQualityChange = options.onQualityChange ?? (() => {});
    this.onConnect = options.onConnect ?? (() => {});
    this.onDisconnect = options.onDisconnect ?? (() => {});
  }

  get state(): ConnectionState { return this._state; }

  /** Report a new connection-quality measurement to the quality listener. */
  reportQuality(quality: ConnectionQuality): void {
    this.onQualityChange(quality);
  }

  /** Establish a WebSocket connection to the server. */
  connect(): void {
    if (this._state === ConnectionState.Connected) return;

    this._state = ConnectionState.Connecting;
    this.onStateChange(this._state);

    try {
      this.socket = new WebSocket(this.url);
      this.socket.binaryType = 'arraybuffer';

      this.socket.onopen = () => {
        this._state = ConnectionState.Connected;
        this.onStateChange(this._state);
        this.onConnect();
      };

      this.socket.onmessage = (event: MessageEvent) => {
        if (event.data instanceof ArrayBuffer) {
          this.onMessage(deserialize(event.data));
        }
      };

      this.socket.onclose = (event: CloseEvent) => {
        this._state = ConnectionState.Disconnected;
        this.onStateChange(this._state);
        this.onDisconnect(event.code, event.reason);
        this.socket = null;
      };

      this.socket.onerror = () => {
        this._state = ConnectionState.Error;
        this.onStateChange(this._state);
      };
    } catch {
      this._state = ConnectionState.Error;
      this.onStateChange(this._state);
    }
  }

  /** Send a serialized message (not a GameMessage object). */
  send(data: Uint8Array): void {
    if (this._state !== ConnectionState.Connected || !this.socket) return;
    this.socket.send(data.slice());
  }

  /** Gracefully close the WebSocket connection. */
  disconnect(): void {
    this._state = ConnectionState.Disconnecting;
    this.onStateChange(this._state);
    if (this.socket) {
      this.socket.close(1000, 'Client disconnect');
      this.socket = null;
    }
    this._state = ConnectionState.Disconnected;
    this.onStateChange(this._state);
  }
}
