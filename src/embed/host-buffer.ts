/**
 * @file host-buffer.ts
 * @description The pre-load entry of the embed page: index.html loads this
 * script ahead of the module bundle, so the `arbora-city:host` listener is in
 * place during document parse — before any module evaluates. A host event
 * dispatched while the module graph loads (the e2e page dispatches it 500 ms
 * after navigation) is kept in `window.__arboraCityHostBuffer` and drained by
 * `readHost` in host.ts (CITY-PACKAGE-R001.5).
 *
 * The body below is deliberately plain script: the dev page loads it as a
 * classic script (vite serves it as plain JavaScript), and vite.embed.config.ts
 * emits it verbatim as `host-buffer.js` beside the built page, so the listener
 * is in place during document parse — ahead of every module, whatever speed
 * the module graph loads at. No TypeScript-only syntax may enter it, and the
 * page CSP allows only `self` scripts, so it is a file, never inline.
 */
// spec: CITY-PACKAGE-R001.5
window.__arboraCityHostBuffer = null
window.addEventListener('arbora-city:host', function (event) {
  if (window.__arboraCityHostBuffer == null && event instanceof CustomEvent && event.detail) {
    window.__arboraCityHostBuffer = event.detail
  }
})
