// GAME-NETWORKING-CONNECTION-R002 — Connection lost handler
// Handle a lost connection.


export interface ConnectionLostEvent {
  reason: ConnectionLostReason;
  message: string;
  timestamp: number;
}

export const ConnectionLostReason = {
  ServerClosed: 'SERVER_CLOSED',
  NetworkError: 'NETWORK_ERROR',
  Timeout: 'TIMEOUT',
  AuthFailed: 'AUTH_FAILED',
  ProtocolError: 'PROTOCOL_ERROR',
  Unknown: 'UNKNOWN',
} as const;
export type ConnectionLostReason = (typeof ConnectionLostReason)[keyof typeof ConnectionLostReason];

/**
 * ConnectionLostHandler handles the transition to a lost connection state.
 * It records the reason for the loss and triggers any callbacks.
 */
export class ConnectionLostHandler {
  private lastEvent: ConnectionLostEvent | null;
  private lostListeners: Array<(event: ConnectionLostEvent) => void>;
  private readonly reconnectTimeoutMs: number;

  constructor(reconnectTimeoutMs: number = 3000) {
    this.lastEvent = null;
    this.lostListeners = [];
    this.reconnectTimeoutMs = reconnectTimeoutMs;
  }

  /**
   * Handle a connection loss with a specific reason.
   */
  handleLost(reason: ConnectionLostReason, message?: string): ConnectionLostEvent {
    const event: ConnectionLostEvent = {
      reason,
      message: message || reason,
      timestamp: Date.now(),
    };

    this.lastEvent = event;

    for (const listener of this.lostListeners) {
      listener(event);
    }

    return event;
  }

  /**
   * Handle a connection timeout.
   */
  handleTimeout(): ConnectionLostEvent {
    return this.handleLost(ConnectionLostReason.Timeout, 'Connection timed out');
  }

  /**
   * Handle a server-initiated close.
   */
  handleServerClose(code: number, reason: string): ConnectionLostEvent {
    let lostReason: ConnectionLostReason;
    if (code === 1008) lostReason = ConnectionLostReason.AuthFailed;
    else if (code === 4000 || code >= 4500) lostReason = ConnectionLostReason.ProtocolError;
    else lostReason = ConnectionLostReason.ServerClosed;

    return this.handleLost(lostReason, reason);
  }

  /**
   * Handle a network error.
   */
  handleNetworkError(error: Error): ConnectionLostEvent {
    return this.handleLost(ConnectionLostReason.NetworkError, error.message);
  }

  /**
   * Get the last lost event.
   */
  getLastEvent(): ConnectionLostEvent | null {
    return this.lastEvent;
  }

  /**
   * Get the time since last connection loss.
   */
  getTimeSinceLossMs(): number {
    if (!this.lastEvent) return Infinity;
    return Date.now() - this.lastEvent.timestamp;
  }

  /**
   * Check if we should attempt reconnection.
   * Only allows reconnection if enough time has passed since the last loss.
   */
  shouldReconnect(): boolean {
    if (!this.lastEvent) return true;
    return (Date.now() - this.lastEvent.timestamp) >= this.reconnectTimeoutMs;
  }

  /**
   * Register a lost event listener.
   */
  onLost(listener: (event: ConnectionLostEvent) => void): void {
    this.lostListeners.push(listener);
  }

  /**
   * Remove a lost event listener.
   */
  offLost(listener: (event: ConnectionLostEvent) => void): void {
    this.lostListeners = this.lostListeners.filter(l => l !== listener);
  }

  /**
   * Reset the handler.
   */
  reset(): void {
    this.lastEvent = null;
  }
}
