import { envoyer, ecouter } from './canal.js'
import { allerVers } from './navigation.js'
import { creerRoue } from './roue.js'

document.querySelector('#retour').addEventListener('pointerup', () => allerVers('accueil'))

creerRoue(
  document.querySelector('#roue'),
  (angle) => envoyer({ type: 'angle', angle }),       // la roue tourne
  (n) => envoyer({ type: 'doigts', n }),               // des doigts se posent / se lèvent
)

// Ce que la table affiche selon ce qui se passe dans le jeu
const CONSIGNES = {
  attente: '👆 👆',
  marche: '',
  danger: '!',
  bravo: '★',
  rate: '✗',
  perdu: '✗✗✗',
  victoire: '★ ★ ★',
}

ecouter((msg) => {
  if (msg.type !== 'jeu') return
  document.body.dataset.jeu = msg.etat
  document.querySelector('#consigne').textContent = CONSIGNES[msg.etat] ?? ''
})