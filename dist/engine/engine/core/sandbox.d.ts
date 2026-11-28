/**
 * The deliberately narrow, build-time posture for the local sandbox. It never
 * applies to a served build: Vite substitutes the flag at build time, and
 * callers must opt in with exactly `1` on a loopback host.
 */
export declare function isCitySandbox(value?: string | undefined, hostname?: string): boolean;
//# sourceMappingURL=sandbox.d.ts.map