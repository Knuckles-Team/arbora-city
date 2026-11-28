/** Own exactly one current layer while async replacements may finish out of order. */
export function createAsyncLayerSlot(initial) {
    let current = initial;
    let revision = 0;
    let disposed = false;
    return {
        get current() {
            return current;
        },
        async replace(load) {
            if (disposed)
                return;
            const requested = ++revision;
            const next = await load();
            if (requested !== revision) {
                next.dispose();
                return;
            }
            const previous = current;
            current = next;
            previous.dispose();
        },
        dispose() {
            if (disposed)
                return;
            disposed = true;
            revision++;
            current.dispose();
        },
    };
}
//# sourceMappingURL=asyncLayer.js.map