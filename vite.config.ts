import { defineConfig, loadEnv, type Plugin } from 'vite'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }
  const factory: Plugin = {
    name: 'local-factory-api',
    async configureServer(server) {
      const { factoryMiddleware } = await import(pathToFileURL(resolve('scripts/factory-api.mjs')).href)
      server.middlewares.use(factoryMiddleware(env))
    },
    async configurePreviewServer(server) {
      const { factoryMiddleware } = await import(pathToFileURL(resolve('scripts/factory-api.mjs')).href)
      server.middlewares.use(factoryMiddleware(env))
    },
  }
  return {
    envPrefix: ['VITE_GEMINI_MODEL'],
    plugins: [factory, react(), tailwindcss()],
    // Routes and the langchain pipeline are lazy; the largest remaining chunk is the home page's chart/motion vendor code (~520 kB).
    build: { chunkSizeWarningLimit: 600 },
  }
})
