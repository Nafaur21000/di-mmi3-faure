// Envoyer un message à l'autre écran (même s'il est sur un autre appareil)
export function envoyer(data) {
    import.meta.hot.send('escher:message', data)
  }
  
  // Recevoir les messages de l'autre écran
  export function ecouter(callback) {
    import.meta.hot.on('escher:message', callback)
  }