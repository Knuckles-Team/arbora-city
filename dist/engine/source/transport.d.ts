/**
 * @file transport.ts
 * @description The one door to Arbora that a host injects. The package never
 * opens a connection itself (constitution R-I).
 */
export interface ArboraTransport {
    /** Invoke one Arbora operation by id and return its decoded result. */
    invoke(op: string, params: Record<string, unknown>): Promise<unknown>;
}
//# sourceMappingURL=transport.d.ts.map