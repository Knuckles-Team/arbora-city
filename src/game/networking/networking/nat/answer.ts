// <GAME-NETWORKING-NAT-R004>
import type { IceCandidate } from './gather.js';
import type { IceOffer } from './offer.js';

/** An ICE answer to a previously created offer. */
export interface IceAnswer { sessionId: string; candidates: IceCandidate[]; }

/** Validates and records ICE answers against pending offers. */
export class IceAnswerHandler {
  private readonly pending = new Map<string, IceOffer>();
  expect(offer: IceOffer): void { this.pending.set(offer.sessionId, offer); }
  /** Accept an answer; returns the best remote candidate or null when the session is unknown or empty. */
  accept(answer: IceAnswer): IceCandidate | null {
    if (!this.pending.has(answer.sessionId) || answer.candidates.length === 0) return null;
    this.pending.delete(answer.sessionId);
    return [...answer.candidates].sort((a, b) => b.priority - a.priority)[0] ?? null;
  }
}
