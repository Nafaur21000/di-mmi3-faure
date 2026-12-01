// Canal partagé entre les deux fenêtres (même origine = localhost:5173)
const canal = new BroadcastChannel('gravite-relative')

export function envoyer(type, data = {}) {
  canal.postMessage({ type, ...data, t: performance.now() })
}

export function ecouter(callback) {
  canal.addEventListener('message', (e) => callback(e.data))
}