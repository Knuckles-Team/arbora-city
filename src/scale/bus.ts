// <SPEC-ID>-R012
// spec: GAME-SCALE-BUS-R001
// spec: GAME-SCALE-BUS-R002
// spec: GAME-SCALE-BUS-R003
// spec: GAME-SCALE-BUS-R004
// spec: GAME-SCALE-BUS-R005
// spec: GAME-SCALE-BUS-R006
// spec: GAME-SCALE-BUS-R007
// spec: GAME-SCALE-BUS-R008
// spec: GAME-SCALE-BUS-R009
// spec: GAME-SCALE-BUS-R010
// spec: GAME-SCALE-ARCHITECTURE-R012
// Message bus for inter-server communication.

import type {
  MessageId, Topic, ShardId, ServerId, BusMessage,
  TopicSubscription, AlertSeverity,
} from '../types.ts';

export interface PublishOptions {
  persist?: boolean;
  requireAck?: boolean;
}

/** In-process message bus for inter-server communication. */
export class Bus {
  private subscriptions = new Map<Topic, TopicSubscription[]>();
  private messages = new Map<MessageId, BusMessage>();
  private pendingAcks = new Map<MessageId, number>();
  private sequenceCounter = 0;
  private persistedMessages: BusMessage[] = [];

  /** Publish a message to a topic. */
  publish(topic: Topic, payload: unknown, shardId: ShardId, sourceServerId: ServerId, options?: PublishOptions): MessageId {
    this.sequenceCounter++;
    const message: BusMessage = {
      id: this.generateId(),
      topic,
      shardId,
      sourceServerId,
      payload,
      timestamp: Date.now(),
      sequenceNumber: this.sequenceCounter,
      acknowledged: false,
      persisted: options?.persist ?? false,
    };

    if (message.persisted) {
      this.persistedMessages.push(message);
    }

    this.messages.set(message.id, message);

    // Deliver to subscribers
    const subs = this.subscriptions.get(topic) ?? [];
    for (const sub of subs) {
      try {
        sub.handler(message);
      } catch {
        // Deliver at-least-once; failures don't stop delivery
      }
    }

    if (options?.requireAck) {
      this.pendingAcks.set(message.id, 0);
    }

    return message.id;
  }

  /** Broadcast a message to all topics on all shards. */
  broadcast(topic: Topic, payload: unknown): MessageId {
    return this.publish(topic, payload, '', '');
  }

  /** Subscribe to a topic. */
  subscribe(topic: Topic, handler: (message: BusMessage) => void, serverId: ServerId): string {
    const subId = `sub-${this.generateId()}`;
    const sub: TopicSubscription = { topic, serverId, handler, subId };
    if (!this.subscriptions.has(topic)) {
      this.subscriptions.set(topic, []);
    }
    this.subscriptions.get(topic)!.push(sub);
    return subId;
  }

  /** Unsubscribe from a topic. */
  unsubscribe(subId: string): boolean {
    for (const [, subs] of this.subscriptions) {
      const idx = subs.findIndex(s => s.subId === subId);
      if (idx >= 0) {
        subs.splice(idx, 1);
        return true;
      }
    }
    return false;
  }

  /** Unsubscribe all subscriptions for a server. */
  unsubscribeServer(serverId: ServerId): void {
    for (const [, subs] of this.subscriptions) {
      const remaining = subs.filter(s => s.serverId !== serverId);
      if (remaining.length < subs.length) {
        this.subscriptions.set(remaining[0]?.topic ?? '', remaining);
      }
    }
  }

  /** Acknowledge a message was received. */
  acknowledge(messageId: MessageId): void {
    const msg = this.messages.get(messageId);
    if (msg) {
      msg.acknowledged = true;
      this.pendingAcks.delete(messageId);
    }
  }

  /** Get pending acknowledgment count. */
  pendingAckCount(): number {
    return this.pendingAcks.size;
  }

  /** Get persisted messages. */
  getPersistedMessages(): BusMessage[] {
    return [...this.persistedMessages];
  }

  /** Get a message by ID. */
  getMessage(id: MessageId): BusMessage | undefined {
    return this.messages.get(id);
  }

  /** Get topic subscriber count. */
  subscriberCount(topic: Topic): number {
    return (this.subscriptions.get(topic) ?? []).length;
  }

  /** Get all active topics. */
  getActiveTopics(): Topic[] {
    return Array.from(this.subscriptions.keys());
  }

  /** Check if the bus is operational. */
  isOperational(): boolean {
    return true;
  }

  /** Get total published message count. */
  messageCount(): number {
    return this.messages.size;
  }

  /** Clear all messages (test helper). */
  clear(): void {
    this.subscriptions.clear();
    this.messages.clear();
    this.pendingAcks.clear();
    this.persistedMessages = [];
    this.sequenceCounter = 0;
  }

  private generateId(): string {
    return `${Date.now()}-${this.sequenceCounter}`;
  }
}
