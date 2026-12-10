import { envoyer, ecouter } from './canal.js'

// Chaque "écran" de l'expérience = une page tactile + une page projection
const PAGES = {
  accueil: { tactile: '/tactile.html', projection: '/projection.html' },
  adulte: { tactile: '/tactileA.html', projection: '/projectionA.html' },
  enfant: { tactile: '/tactileE.html', projection: '/projectionE.html' },
}

// Côté tactile : on prévient le VP, puis on change de page
export function allerVers(nom) {
  envoyer({ type: 'page', page: nom })
  setTimeout(() => { location.href = PAGES[nom].tactile }, 150) // le temps que le message parte
}

// Côté projection : quand la table change de page, le VP suit
export function suivreLaTable() {
  ecouter((msg) => {
    if (msg.type === 'page') location.href = PAGES[msg.page].projection
  })
}