// Startup-verified pinned asset bytes, shared between the verifier and the renderer.
const verified = new Map();
export function pinBytes(path, buf) {
    verified.set(path, buf);
}
export function pinnedBytes(path) {
    return verified.get(path) ?? null;
}
export function verifiedPaths() {
    return [...verified.keys()];
}
//# sourceMappingURL=assets.js.map