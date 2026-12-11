import { envoyer, ecouter } from './canal.js'

// Chaque "écran" de l'expérience = une page tactile + une page projection
const PAGES = {
  accueil: { tactile: '/tactile.html', projection: '/projection.html' },
  adulte: { tactile: '/tactileA.html', projection: '/projectionA.html' },
  enfant: { tactile: '/tactileE.html', projection: '/projectionE.html' },
  quiz: { tactile: '/tactileQ.html', projection: '/projectionQ.html' },
}

// Côté tactile : on prévient le VP, puis on change de page
export function allerVers(nom) {
  try {
    envoyer({ type: 'page', page: nom })
  } catch (erreur) {
    console.warn('Le VP n’a pas pu être prévenu :', erreur)
  }
  // on change de page QUOI QU'IL ARRIVE
  setTimeout(() => { location.href = PAGES[nom].tactile }, 150)
}

// Côté projection : quand la table change de page, le VP suit
export function suivreLaTable() {
  ecouter((msg) => {
    if (msg.type === 'page') location.href = PAGES[msg.page].projection
  })
}