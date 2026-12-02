/**
 * @file dev-entry.ts
 * @description Development entry point for the Arbora City embed page.
 * Uses SandboxTransport for live Arbora MCP connectivity by default,
 * falling back to the demo source when Arbora is unavailable.
 */
import { mountCity } from '../engine/index'
import { createArboraSource, createDemoSource } from '../source/index.js'
import { SandboxTransport } from './sandbox.js'

async function main(): Promise<void> {
  const params = new URLSearchParams(location.search)
  const mode = params.get('mode') || 'sandbox'
  const seed = parseInt(params.get('seed') || '42', 10)
  const quality = (params.get('quality') || 'medium') as 'low' | 'medium' | 'high'
  const kitBaseUrl = params.get('kitBaseUrl') || '/city-assets'
  const arboraUrl = params.get('arboraUrl') || 'ws://localhost:8000'
  const playCinematic = params.get('playCinematic') === '1' || params.get('playCinematic') === 'true'

  // ---- Create the source ----
  let source: ReturnType<typeof createArboraSource> | ReturnType<typeof createDemoSource>
  let effectiveMode = mode

  if (mode === 'demo') {
    // Force demo mode (no network)
    source = createDemoSource(seed)
  } else {
    // Try sandbox first: test Arbora connectivity before committing.
    const connectable = await SandboxTransport.test(arboraUrl, 2000)
    if (connectable) {
      const transport = new SandboxTransport(arboraUrl)
      source = createArboraSource(transport)
    } else {
      console.warn('[Arbora City] sandbox unreachable, falling back to demo source')
      source = createDemoSource(seed)
      effectiveMode = 'demo'
    }
  }

  // ---- Mount the engine ----
  const root = document.getElementById('city-root')
  if (!root) throw new Error('#city-root not found in the page')

  // Identify city UI elements (not the canvas container)
  const topbar = root!.querySelector('.ce-topbar') as HTMLElement | null
  const leftPanel = root!.querySelector('.ce-left') as HTMLElement | null
  const rightPanel = root!.querySelector('.ce-right') as HTMLElement | null
  const feed = root!.querySelector('.ce-feed') as HTMLElement | null
  const controls = root!.querySelector('.ce-controls') as HTMLElement | null
  const fullscreenBtn = root!.querySelector('.ce-fullscreen-btn') as HTMLElement | null
  const instructions = root!.querySelector('.ce-instructions') as HTMLElement | null
  const banner = root!.querySelector('.ce-banner') as HTMLElement | null
  const modalBackdrop = root!.querySelector('.ce-modal-backdrop') as HTMLElement | null
  const body = root!.querySelector('.ce-body') as HTMLElement | null
  const canvasContainer = root!.querySelector('.ce-holder') as HTMLElement | null

  // CSS for cinematic-hidden state
  const style = document.createElement('style')
  style.textContent = `
    .cinematic-hidden { display: none !important; }
    .cinematic-overlay * { pointer-events: none !important; }
    .ce-cinematic .ce-booting, .ce-cinematic .city-booting { display: none !important; }
  `
  document.head.appendChild(style)

  function hideAllUI(): void {
    root!.classList.add('ce-cinematic')
    // Add overlay class to block pointer events + hide specific panels
    ;[topbar, leftPanel, rightPanel, feed, controls, fullscreenBtn, instructions, banner, modalBackdrop].forEach((el) => {
      el?.classList.add('cinematic-hidden')
    })
    // Add overlay class to root for pointer-events
    root!.classList.add('cinematic-overlay')
    // Make the canvas container fill the entire screen
    if (body) {
      body.style.flexDirection = 'row'
      if (canvasContainer) {
        canvasContainer.style.flex = '1 1 auto'
        canvasContainer.style.width = '100%'
        // Make canvas container sit on top of everything during cinematic
        canvasContainer.style.zIndex = '9999'
      }
    }
  }

  function showAllUI(): void {
    root!.classList.remove('ce-cinematic')
    // Restore z-index
    if (canvasContainer) {
      canvasContainer.style.zIndex = ''
    }
    root!.classList.remove('cinematic-overlay')
    ;[topbar, leftPanel, rightPanel, feed, controls, fullscreenBtn, instructions, banner, modalBackdrop].forEach((el) => {
      el?.classList.remove('cinematic-hidden')
    })
    // Restore the canvas container
    if (body) {
      body.style.flexDirection = ''
      if (canvasContainer) {
        canvasContainer.style.flex = ''
        canvasContainer.style.width = ''
      }
    }
  }

  // Hide UI before mounting (cinematic plays immediately)
  // Debug: check if elements are found
  console.log('[dev-entry] Elements to hide:')
  console.log('  topbar:', topbar?.tagName, topbar?.className)
  console.log('  leftPanel:', leftPanel?.tagName, leftPanel?.className)
  console.log('  rightPanel:', rightPanel?.tagName, rightPanel?.className)
  console.log('  feed:', feed?.tagName, feed?.className)
  console.log('  controls:', controls?.tagName, controls?.className)
  console.log('  fullscreenBtn:', fullscreenBtn?.tagName, fullscreenBtn?.className)
  console.log('  instructions:', instructions?.tagName, instructions?.className)
  
  console.log('[dev-entry] hiding UI before mount')
  hideAllUI()
  
  // Verify hiding worked
  console.log('[dev-entry] After hiding:')
  console.log('  topbar hidden:', topbar?.classList.contains('cinematic-hidden'))
  console.log('  topbar display:', topbar ? window.getComputedStyle(topbar).display : 'n/a')
  console.log('  leftPanel hidden:', leftPanel?.classList.contains('cinematic-hidden'))
  console.log('  body direction:', body?.style.flexDirection)
  console.log('  canvas width:', canvasContainer?.style.width)
  console.log('  canvas z-index:', canvasContainer?.style.zIndex)

  const handle = mountCity(root, {
    source,
    kitBaseUrl,
    quality,
    seed,
    reducedMotion: false,
    playCinematic,
    onCinematicShow: showAllUI,
  })

  // ---- Debug log ----
  console.log(
    '[Arbora City] mode=%s seed=%d quality=%s kitBaseUrl=%s arboraUrl=%s playCinematic=%s',
    effectiveMode, seed, quality, kitBaseUrl, arboraUrl, playCinematic,
  )

  // ---- Update mode badge for sandbox/arbora source ----
  if (source.kind === 'arbora') {
    const badge = document.getElementById('mode-badge')
    if (badge) {
      badge.className = 'ce-badge live'
      badge.textContent = 'SANDBOX'
    }
  }

  // ---- Dispatch button ----
  const btnDispatch = document.getElementById('btn-dispatch')
  btnDispatch?.addEventListener('click', () => handle.dispatch({ type: 'dispatch' }))

  // ---- Full-screen toggle ----
  const btnFullscreen = document.getElementById('btn-fullscreen')
  btnFullscreen?.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {})
    } else {
      document.exitFullscreen().catch(() => {})
    }
  })

  // ---- Instructions auto-hide ----
  const instEl = document.getElementById('instructions')
  const dismissBtn = document.getElementById('dismiss-instructions')

  function hideInstructions(): void {
    instEl?.classList.add('hidden')
    setTimeout(() => { if (instEl) instEl.style.display = 'none' }, 500)
  }

  dismissBtn?.addEventListener('click', hideInstructions)
  setTimeout(hideInstructions, 8000)

  // ---- Keyboard shortcuts ----
  document.addEventListener('keydown', (e) => {
    if (e.key === 'f' || e.key === 'F') { btnFullscreen?.click() }
    else if (e.key === 'd' || e.key === 'D') { btnDispatch?.click() }
    else if (e.key === 'Escape') { hideInstructions() }
  })

  // ---- Accessibility: announce mode change ----
  window.addEventListener('message', (evt) => {
    if (typeof evt.data === 'object' && evt.data?.type === 'mode.selected' && evt.data?.detail) {
      const liveRegion = document.getElementById('ce-aria-live')
      liveRegion!.textContent = evt.data.detail
      setTimeout(() => { liveRegion!.textContent = '' }, 5000)
    }
  })

  // ---- Cleanup on page hide ----
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && handle?.dispose) { handle.dispose() }
  })
}

void main()
