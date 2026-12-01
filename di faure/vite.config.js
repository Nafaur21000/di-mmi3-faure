import { defineConfig } from 'vite'

export default defineConfig({
  server: { open: '/tactile.html' },
  build: {
    rollupOptions: {
      input: {
        tactile: 'tactile.html',
        projection: 'projection.html',
      },
    },
  },
})