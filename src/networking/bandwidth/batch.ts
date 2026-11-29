// GAME-NETWORKING-BANDWIDTH-R007 — Message batching
// Batch small messages into a single packet to reduce overhead.

/** A batch entry representing one message within a batch. */
export interface BatchEntry {
  messageId: number;
  data: Uint8Array;
  priority: number;
  timestamp: number;
}

/** Maximum batch size in bytes. */
const MAX_BATCH_SIZE = 1400; // Slightly below typical MTU

/**
 * MessageBatcher groups small messages into batches for efficient transmission.
 * Messages are combined until a size threshold is reached or a timeout fires.
 */
export class MessageBatcher {
  private entries: BatchEntry[];
  private batchSize: number;
  private messageCounter: number;

  /**
   * @param maxSize Maximum batch size in bytes before forcing a flush.
   */
  constructor(maxSize: number = MAX_BATCH_SIZE) {
    this.entries = [];
    this.batchSize = maxSize;
    this.messageCounter = 0;
  }

  /**
   * Add a message to the batch.
   * Returns a BatchResult indicating if the batch is ready to send.
   */
  add(data: Uint8Array, priority: number = 2): BatchResult {
    this.messageCounter++;
    const entry: BatchEntry = {
      messageId: this.messageCounter,
      data,
      priority,
      timestamp: Date.now(),
    };

    const entrySize = 8 + data.length; // 8 bytes header + payload
    const totalSize = this.calculateTotalSize() + entrySize;

    this.entries.push(entry);

    if (totalSize >= this.batchSize || this.entries.length >= 64) {
      return { flushed: true, batch: this.flush() };
    }

    return { flushed: false, batch: null };
  }

  /**
   * Flush the current batch and return its serialized form.
   */
  flush(): SerializedBatch | null {
    if (this.entries.length === 0) return null;

    const entries = this.entries;
    this.entries = [];
    this.batchSize = 0;

    // Calculate serialized size
    let headerSize = 4 + entries.length * 8; // count(4) + [id(4) + len(4)] per entry
    for (const e of entries) {
      headerSize += 8 + e.data.length;
    }

    const buf = new Uint8Array(headerSize);
    const view = new DataView(buf.buffer);
    let offset = 0;

    // Header: batch count
    view.setUint32(offset, entries.length, true);
    offset += 4;

    // Entry headers: [messageId(4)][dataLen(4)]
    const headerEnd = offset;
    for (const e of entries) {
      view.setUint32(offset, e.messageId, true);
      offset += 4;
      view.setUint32(offset, e.data.length, true);
      offset += 4;
    }

    // Entry payloads
    for (const e of entries) {
      buf.set(e.data, offset);
      offset += e.data.length;
    }

    return { data: buf.slice(0, offset), entryCount: entries.length };
  }

  /**
   * Parse a serialized batch back into individual messages.
   */
  static parse(data: Uint8Array): BatchEntry[] | null {
    if (data.length < 4) return null;

    const view = new DataView(data.buffer);
    let offset = 0;
    const count = view.getUint32(offset, true);
    offset += 4;

    if (count === 0 || count > 1000) return null;

    // Read headers
    const headers: { id: number; len: number }[] = [];
    for (let i = 0; i < count; i++) {
      if (offset + 8 > data.length) return null;
      headers.push({
        id: view.getUint32(offset, true),
        len: view.getUint32(offset + 4, true),
      });
      offset += 8;
    }

    // Read payloads
    const entries: BatchEntry[] = [];
    for (const h of headers) {
      if (offset + h.len > data.length) return null;
      const dataCopy = new Uint8Array(data.slice(offset, offset + h.len));
      entries.push({
        messageId: h.id,
        data: dataCopy,
        priority: 2,
        timestamp: Date.now(),
      });
      offset += h.len;
    }

    return entries;
  }

  /**
   * Get the current batch size in bytes (estimated).
   */
  getCurrentSize(): number {
    return this.calculateTotalSize();
  }

  /**
   * Clear the batch without flushing.
   */
  clear(): void {
    this.entries = [];
    this.batchSize = 0;
  }

  /**
   * Check if the batch has any entries.
   */
  isEmpty(): boolean {
    return this.entries.length === 0;
  }

  private calculateTotalSize(): number {
    let size = 0;
    for (const e of this.entries) {
      size += 8 + e.data.length;
    }
    return size;
  }
}

/** Result of adding a message to the batcher. */
export interface BatchResult {
  flushed: boolean;
  batch: SerializedBatch | null;
}

/** A serialized batch ready for transmission. */
export interface SerializedBatch {
  data: Uint8Array;
  entryCount: number;
}
