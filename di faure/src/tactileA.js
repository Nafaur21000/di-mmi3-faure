import { envoyer, ecouter } from './canal.js'
import { allerVers } from './navigation.js'
import { creerRoue } from './roue.js'

document.querySelector('#retour').addEventListener('pointerup', () => allerVers('accueil'))

creerRoue(document.querySelector('#roue'), (angle) => {
  envoyer({ type: 'angle', angle })
})

// Le VP nous dit où on en est → la table affiche une consigne courte
const CONSIGNES = {
  cherche: 'Tournez doucement',
  proche: 'Presque… arrêtez-vous',
  'trop-vite': 'Trop vite !',
  chute: 'Il est tombé',
  trouve: '',
  final: '',
}

let minuteurChoix = null

ecouter((msg) => {
  if (msg.type !== 'adulte') return
  document.body.dataset.jeu = msg.etat
  document.querySelector('#consigne').textContent = CONSIGNES[msg.etat] ?? ''

  // fin de l'expérience : on propose le quiz (quelques secondes après le moment clé)
  if (msg.etat === 'final') {
    setTimeout(() => document.body.classList.add('choix-visible'), 4000)
    // sans réponse au bout de 25 s → retour à l'accueil
    minuteurChoix = setTimeout(() => allerVers('accueil'), 25000)
  }
})

document.querySelector('#quiz-oui').addEventListener('pointerup', () => {
  clearTimeout(minuteurChoix)
  allerVers('quiz')
})
document.querySelector('#quiz-non').addEventListener('pointerup', () => {
  clearTimeout(minuteurChoix)
  allerVers('accueil')
})