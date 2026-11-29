// GAME-SERVER-PLAYERLIMIT-R003 — Full server notification

export interface FullNotification {
  /** Player ID receiving the notification */
  playerId: string;
  /** The notification message */
  message: string;
  /** Queue position, if applicable */
  queuePosition?: number;
  /** Estimated wait time in ms */
  estimatedWaitMs?: number;
}

/** Manages full-server notifications to arriving players */
export class FullServerNotifier {
  private readonly pendingNotifications: FullNotification[] = [];

  /** Create a notification for a player trying to join a full server */
  createNotification(
    playerId: string,
    queuePosition: number,
    estimatedWaitMs: number,
  ): FullNotification {
    const notification: FullNotification = {
      playerId,
      message: 'Server is currently full. You have been added to the waiting queue.',
      queuePosition,
      estimatedWaitMs,
    };
    this.pendingNotifications.push(notification);
    return notification;
  }

  /** Get a notification for a specific player */
  getForPlayer(playerId: string): FullNotification | undefined {
    return this.pendingNotifications.find((n) => n.playerId === playerId);
  }

  /** Send a notification (in production, push to player's connection) */
  send(playerId: string): FullNotification | null {
    const notification = this.getForPlayer(playerId);
    if (!notification) return null;
    // Acknowledge delivery
    return notification;
  }

  /** Clear notifications for a player (after they've been notified) */
  ack(playerId: string): void {
    const idx = this.pendingNotifications.findIndex((n) => n.playerId === playerId);
    if (idx >= 0) {
      this.pendingNotifications.splice(idx, 1);
    }
  }

  /** Get all pending notifications */
  getAll(): FullNotification[] {
    return [...this.pendingNotifications];
  }

  /** Count of pending notifications */
  get pendingCount(): number {
    return this.pendingNotifications.length;
  }
}
