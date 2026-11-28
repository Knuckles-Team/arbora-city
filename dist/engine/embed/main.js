/**
 * @file main.ts
 * @description The embed page entry. With no injected host, or with
 * `?source=demo`, it mounts the labelled demo city. A host-backed city needs
 * the Arbora source of CITY-SOURCE-R002, which this build does not carry yet.
 */
import { mountCity } from '../engine/index';
import { createDemoSource } from '../source/index';
import { readHost } from './host';
async function main() {
    const container = document.getElementById('city');
    if (!container)
        throw new Error('the embed page has no #city element');
    const params = new URLSearchParams(window.location.search);
    const host = params.get('source') === 'demo' ? null : await readHost();
    if (host) {
        container.textContent = 'A host transport was injected, but this build carries no Arbora source.';
        return;
    }
    mountCity(container, { source: createDemoSource(), kitBaseUrl: new URL('./city-kit', window.location.href).pathname });
}
void main();
//# sourceMappingURL=main.js.map