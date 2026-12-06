# Cross-origin isolation for the threaded physics module

The Jolt physics module has a threaded build. It uses shared memory and worker threads, which a browser gives
only to a cross-origin isolated page. The loader chooses it once at start when the page is isolated and the
device profile asks for job threads. In every other page it runs the single-thread module with the same
simulation result, and the performance profile records which one ran (`variant` and `threads`).

## Headers on the page that runs the engine

Send these on the document and on every script and worker the page loads:

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

`Cross-Origin-Embedder-Policy: credentialless` also works in Chromium and Firefox and is easier when a page
loads third-party images. Safari ignores it and runs the single-thread module.

## Subresources

Every file the page loads from another origin (kit assets, tiles, fonts, images) must send
`Cross-Origin-Resource-Policy: cross-origin` or the CORS headers for the page's origin. Files from the
page's own origin need nothing more.

## Revalidated responses

Send the headers on every answer, including a `304 Not Modified` revalidation. WebKit refuses to load a
module worker's script when its revalidation comes back without `Cross-Origin-Resource-Policy`, so a cache
server that answers 304 with a bare response kills the worker and the engine never boots.

## Embedding in an iframe

A host page that embeds the engine in an iframe must be isolated itself, with the two headers above, and must
give the frame `allow="cross-origin-isolated"`. An embedding page that is not isolated cannot create shared
memory, so the engine runs the single-thread module there.

## Check

`crossOriginIsolated` is `true` in the page console, and the performance profile shows `variant: threaded`.
This repository's dev server sends the headers (`vite.dev.config.ts`).
