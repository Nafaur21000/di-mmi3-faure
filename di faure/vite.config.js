import { defineConfig } from 'vite'

// Le serveur Vite renvoie chaque message à toutes les pages connectées
function relais() {
  return {
    name: 'relais',
    configureServer(server) {
      const hot = server.environments?.client?.hot ?? server.ws
      hot.on('escher:message', (data) => hot.send('escher:message', data))
    },
  }
}

export default defineConfig({
  plugins: [relais()],
  server: { host: true },
  build: {
    rollupOptions: {
      input: {
        tactile: 'tactile.html',
        projection: 'projection.html',
      },
    },
  },
})