// <GAME-NETWORKING-R010>

import { ConnectionState } from './types.js';

/**
 * Graceful disconnect helper.
 * Ensures the connection state transitions through Disconnecting → Disconnected.
 */
export class GracefulDisconnect {
  private state: ConnectionState;
  private onStateChange: (state: ConnectionState) => void;
  private onClose: () => void;

  constructor(options: {
    state: ConnectionState;
    onStateChange: (state: ConnectionState) => void;
    onClose?: () => void;
  }) {
    this.state = options.state;
    this.onStateChange = options.onStateChange;
    this.onClose = options.onClose ?? (() => {});
  }

  /**
   * Perform a graceful disconnect:
   * 1. Transition to Disconnecting
   * 2. Signal peer (via callback)
   * 3. Wait for close signal
   * 4. Transition to Disconnected
   */
  execute(closeCallback: () => void, onClosed: () => void): void {
    if (this.state !== ConnectionState.Connected) {
      onClosed();
      return;
    }

    this.state = ConnectionState.Disconnecting;
    this.onStateChange(this.state);

    // Signal the peer and begin close
    closeCallback();

    // Wait for the underlying connection to close, then transition
    this.onClose = () => {
      this.state = ConnectionState.Disconnected;
      this.onStateChange(this.state);
      onClosed();
    };
  }

  /** Signal that the underlying connection has closed, completing a pending graceful disconnect. */
  notifyClosed(): void {
    this.onClose();
  }

  /** Force disconnect without waiting for close. */
  force(): void {
    this.state = ConnectionState.Disconnected;
    this.onStateChange(this.state);
  }
}
