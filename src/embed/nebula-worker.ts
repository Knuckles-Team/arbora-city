import { bakeNebula } from './nebula-texture.js'

addEventListener('message', (event: MessageEvent<{ seed: number; width: number; height: number }>) => {
  const { seed, width, height } = event.data
  const { buffer } = bakeNebula(seed, width, height)
  self.postMessage(buffer, { transfer: [buffer] })
})
