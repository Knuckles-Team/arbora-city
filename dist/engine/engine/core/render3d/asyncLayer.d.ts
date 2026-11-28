/** Own exactly one current layer while async replacements may finish out of order. */
export declare function createAsyncLayerSlot<T extends {
    dispose(): void;
}>(initial: T): {
    readonly current: T;
    replace(load: () => Promise<T>): Promise<void>;
    dispose(): void;
};
//# sourceMappingURL=asyncLayer.d.ts.map