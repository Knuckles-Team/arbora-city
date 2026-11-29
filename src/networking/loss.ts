// <SPEC-GAME-NETWORKING-R007>

/**
 * Packet loss detector — monitors gaps in sequence numbers
 * to detect when packets are lost.
 */
export class PacketLossDetector {
  /** Highest sequence number seen. */
  private lastSeq = 0;
  /** Count of detected loss events. */
  private lossCount = 0;
  /** Total messages processed. */
  private totalCount = 0;

  /**
   * Process an incoming message sequence number.
   * Returns true if a gap was detected (packet loss).
   */
  process(seq: number): boolean {
    this.totalCount++;

    if (this.lastSeq === 0) {
      this.lastSeq = seq;
      return false;
    }

    const gap = seq - this.lastSeq - 1;
    if (gap > 0) {
      this.lossCount++;
      this.lastSeq = seq;
      return true;
    }

    this.lastSeq = seq;
    return false;
  }

  /** Get the total number of detected loss events. */
  getLossCount(): number {
    return this.lossCount;
  }

  /** Get the total number of messages processed. */
  getTotalCount(): number {
    return this.totalCount;
  }

  /** Get the packet loss rate (0–1). */
  getLossRate(): number {
    if (this.totalCount === 0) return 0;
    return this.lossCount / this.totalCount;
  }

  /** Reset all counters. */
  reset(): void {
    this.lastSeq = 0;
    this.lossCount = 0;
    this.totalCount = 0;
  }
}
