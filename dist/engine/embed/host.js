/** The host object, or null after `waitMs` without one (the `arbora-city:host` window event carries it). */
export function readHost(waitMs = 2000) {
    if (window.arboraCityHost)
        return Promise.resolve(window.arboraCityHost);
    return new Promise((resolve) => {
        const done = (host) => {
            clearTimeout(timer);
            window.removeEventListener('arbora-city:host', onHost);
            resolve(host);
        };
        const onHost = (event) => {
            done(event.detail);
        };
        const timer = setTimeout(() => {
            done(null);
        }, waitMs);
        window.addEventListener('arbora-city:host', onHost);
    });
}
//# sourceMappingURL=host.js.map