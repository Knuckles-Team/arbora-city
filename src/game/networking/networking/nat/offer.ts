// <GAME-NETWORKING-NAT-R003>
import type { IceCandidate } from './gather.js';

/** An ICE offer sent to a remote peer. */
export interface IceOffer { sessionId: string; candidates: IceCandidate[]; createdAt: number; }

/** Creates ICE offers from gathered candidates. */
export class IceOfferCreator {
  private counter = 0;
  create(candidates: IceCandidate[]): IceOffer {
    if (candidates.length === 0) throw new Error('cannot create an ICE offer without candidates');
    this.counter += 1;
    return { sessionId: `ice-${this.counter}`, candidates: [...candidates], createdAt: Date.now() };
  }
}
