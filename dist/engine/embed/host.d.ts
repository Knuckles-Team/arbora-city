/**
 * @file host.ts
 * @description The object a host page injects before the embed loads.
 */
import type { ArboraTransport } from '../source/transport';
export interface EmbedHost {
    transport: ArboraTransport;
    kitBaseUrl: string;
    capabilities?: {
        heartbeat: boolean;
    };
}
declare global {
    interface Window {
        arboraCityHost?: EmbedHost;
    }
}
/** The host object, or null after `waitMs` without one (the `arbora-city:host` window event carries it). */
export declare function readHost(waitMs?: number): Promise<EmbedHost | null>;
//# sourceMappingURL=host.d.ts.map