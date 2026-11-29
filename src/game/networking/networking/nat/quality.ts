// <GAME-NETWORKING-NAT-R007>
export type LinkQuality = 'excellent' | 'good' | 'poor' | 'unusable';

/** Monitors connection quality from round-trip time and loss samples. */
export class ConnectionQualityMonitor {
  private readonly rtts: number[] = [];
  private lost = 0;
  private sent = 0;
  private readonly window: number;
  constructor(window = 50) { this.window = window; }
  record(rttMs: number | null): void {
    this.sent += 1;
    if (rttMs === null) { this.lost += 1; return; }
    this.rtts.push(rttMs);
    if (this.rtts.length > this.window) this.rtts.shift();
  }
  lossRate(): number { return this.sent === 0 ? 0 : this.lost / this.sent; }
  averageRtt(): number { return this.rtts.length === 0 ? 0 : this.rtts.reduce((a, b) => a + b, 0) / this.rtts.length; }
  quality(): LinkQuality {
    const rtt = this.averageRtt(); const loss = this.lossRate();
    if (loss > 0.25 || rtt > 500) return 'unusable';
    if (loss > 0.1 || rtt > 200) return 'poor';
    if (loss > 0.02 || rtt > 80) return 'good';
    return 'excellent';
  }
}
