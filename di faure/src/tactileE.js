import { envoyer, ecouter } from './canal.js'
import { allerVers } from './navigation.js'
import { creerRoue } from './roue.js'
import { SONS, activerSon, gronder } from './sons.js'

document.querySelector('#retour').addEventListener('pointerup', () => allerVers('accueil'))

// le son ne peut démarrer qu'après un premier toucher
document.addEventListener('pointerdown', activerSon)

// ---------- la roue
let dernierAngle = 0
let dernierTemps = performance.now()
creerRoue(
  document.querySelector('#roue'),
  (angle) => {
    envoyer({ type: 'angle', angle })
    // grondement de pierre : plus on tourne vite, plus ça gronde
    const t = performance.now()
    gronder(Math.abs(angle - dernierAngle) / Math.max(t - dernierTemps, 1) * 1000)
    dernierAngle = angle
    dernierTemps = t
  },
  (n) => envoyer({ type: 'doigts', n }),
)
setInterval(() => { if (performance.now() - dernierTemps > 120) gronder(0) }, 100)

// ---------- ce que la table affiche selon le jeu
const CONSIGNES = {
  niveau: '',
  attente: '👆 👆',
  marche: '',
  danger: '!',
  bravo: '★',
  rate: '✗',
  perdu: '✗✗✗',
  victoire: '★ ★ ★',
}

let etatJeu = 'attente'
ecouter((msg) => {
  if (msg.type === 'jeu') {
    etatJeu = msg.etat
    document.body.dataset.jeu = msg.etat
    document.querySelector('#consigne').textContent = CONSIGNES[msg.etat] ?? ''
  }
  // le VP demande un son
  if (msg.type === 'son') SONS[msg.nom]?.()
})

// ---------- choix du niveau
document.querySelectorAll('[data-niveau]').forEach((b) => {
  b.addEventListener('pointerup', () => envoyer({ type: 'niveau', niveau: b.dataset.niveau }))
})

// on demande au VP où en est le jeu (si la table s'ouvre après lui)
envoyer({ type: 'hello' })

// ---------- bruits de pas tant que le voyageur marche
setInterval(() => {
  if (etatJeu === 'marche' || etatJeu === 'bravo') SONS.pas()
  if (etatJeu === 'danger') SONS.pas()
}, 330)