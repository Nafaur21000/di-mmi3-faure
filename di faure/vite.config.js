import { defineConfig } from 'vite'

// Le serveur Vite renvoie chaque message à toutes les pages connectées
// (c'est ce qui permet au téléphone de parler au PC)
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
        tactileA: 'tactileA.html',
        tactileE: 'tactileE.html',
        projection: 'projection.html',
        projectionA: 'projectionA.html',
        projectionE: 'projectionE.html',
        tactileQ: 'tactileQ.html',
        projectionQ: 'projectionQ.html',
      },
    },
  },
})