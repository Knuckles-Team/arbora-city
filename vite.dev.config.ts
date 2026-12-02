import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    root: 'src/embed',
    server: {
      port: parseInt(env.VITE_PORT || '5173', 10),
      strictPort: true,
      open: false,
    },
    build: {
      outDir: '../../dist/embed',
      emptyOutDir: false,
    },
    optimizeDeps: {
      exclude: ['three', 'zod'],
    },
    // Serve static files from public/ at the URL root
    publicDir: 'public',
  }
})
