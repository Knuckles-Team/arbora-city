// spec: CITY-RUNTIME-R001.5
/**
 * @file render.worker.ts
 * @description The render worker (CITY-RUNTIME-R001.5): it creates the
 * renderer of CITY-RENDER-R001.1 on the transferred offscreen canvas and
 * answers `ready` when the renderer is up, or `noGpu` when the backend is
 * none or unavailable. It holds the MessageChannel port the sim snapshots
 * flow through and answers `pick` with `pickResult`. The DOM HUD and panels
 * stay on the main thread. Only a real worker scope starts it; importing
 * this module anywhere else does nothing.
 */
import { createRenderer, selectBackend, type Backend, type BackendEnv } from '../render/backend'
import type { RenderCommand, RenderMessage } from './renderHost'

/** The part of the worker scope the host uses. */
const scope = globalThis as unknown as {
  WorkerGlobalScope?: unknown
  postMessage?: (message: RenderMessage, transfer?: Transferable[]) => void
  onmessage?: ((event: { data: RenderCommand }) => void) | null
}

/** The worker's logic with no dependence on `self`, so tests drive the same code the worker runs. */
export function createRenderWorker(post: (message: RenderMessage, transfer?: Transferable[]) => void): { handle(command: RenderCommand): Promise<void> } {
  let renderer: Awaited<ReturnType<typeof createRenderer>> | null = null
  let snapshotPort: MessagePort | null = null

  const handle = async (command: RenderCommand): Promise<void> => {
    switch (command.type) {
      case 'init': {
        snapshotPort = command.snapshotPort
        // The worker chooses the backend itself: the worker scope holds the
        // page's navigator, and WebGL2 comes from the offscreen canvas.
        const env: BackendEnv = {
          gpu: (globalThis as unknown as { navigator?: { gpu?: BackendEnv['gpu'] } }).navigator?.gpu,
          webgl2: (canvas) => (canvas as unknown as OffscreenCanvas).getContext('webgl2') !== null,
        }
        try {
          const backend: Backend = await selectBackend(command.canvas as unknown as HTMLCanvasElement, command.query, env)
          renderer = await createRenderer(command.canvas as unknown as HTMLCanvasElement, backend)
        } catch {
          // A forced backend the browser lacks refuses BACKEND_UNAVAILABLE,
          // and a renderer that will not come up is no better: the host
          // sends NoGpu and the schematic renders.
          post({ type: 'noGpu' })
          return
        }
        post({ type: 'ready' })
        return
      }
      case 'pick': {
        // The scene view joins the worker with its own row; until then the
        // worker holds no entities and every pick answers null.
        post({ type: 'pickResult', requestId: command.requestId, entityId: null })
        return
      }
      case 'input':
      case 'events': {
        // The main thread forwards pointer, wheel and key input and the
        // source events as commands; the render view consumes them when the
        // frame loop joins the worker.
        return
      }
      case 'dispose': {
        renderer?.dispose()
        renderer = null
        snapshotPort?.close()
        snapshotPort = null
        return
      }
    }
  }

  return { handle }
}

// Only a real worker scope starts the loop; importing this module anywhere else (tests, the main graph) does nothing.
if (typeof scope.WorkerGlobalScope !== 'undefined' && scope.postMessage) {
  const host = createRenderWorker((message, transfer) => scope.postMessage?.(message, transfer ?? []))
  scope.onmessage = (event) => {
    void host.handle(event.data)
  }
}
