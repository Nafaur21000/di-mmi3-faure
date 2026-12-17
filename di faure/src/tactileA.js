import { envoyer, ecouter } from './canal.js'
import { allerVers } from './navigation.js'
import { creerRoue } from './roue.js'
import { SONS, activerSon, gronder } from './sons.js'

document.querySelector('#retour').addEventListener('pointerup', () => allerVers('accueil'))

// le son ne peut démarrer qu'après un premier toucher
document.addEventListener('pointerdown', activerSon)

// ---------- la roue (+ grondement de pierre selon la vitesse)
let dernierAngle = 0
let dernierTemps = performance.now()
creerRoue(document.querySelector('#roue'), (angle) => {
  envoyer({ type: 'angle', angle })
  const t = performance.now()
  const vitesse = Math.abs(angle - dernierAngle) / Math.max(t - dernierTemps, 1) * 1000
  gronder(vitesse * 0.6)          // un peu plus discret que pour les enfants
  dernierAngle = angle
  dernierTemps = t
})
// la roue ne bouge plus → le grondement s'arrête
setInterval(() => { if (performance.now() - dernierTemps > 120) gronder(0) }, 100)

// Le VP nous dit où on en est → la table affiche une consigne courte
const CONSIGNES = {
  cherche: 'Tournez doucement',
  proche: 'Presque… arrêtez-vous',
  'trop-vite': 'Trop vite !',
  chute: 'Il est tombé',
  trouve: '',
  final: '',
}

// pour ne pas répéter un même petit son en rafale
const derniereFois = {}
function pasTropSouvent(nom, ms) {
  const t = performance.now()
  if (t - (derniereFois[nom] ?? -Infinity) < ms) return
  derniereFois[nom] = t
  SONS[nom]()
}

// le son qui va avec chaque moment (on le joue quand on ENTRE dans l'état)
function sonPour(etat, avant) {
  if (etat === 'cherche' && (avant === '' || avant === 'trouve')) SONS.nouvelle()   // nouveau personnage
  if (etat === 'proche' && avant === 'cherche') pasTropSouvent('proche', 800)
  if (etat === 'trop-vite') pasTropSouvent('alerte', 1200)
  if (etat === 'chute') SONS.decroche()
  if (etat === 'trouve') SONS.revele()
  if (etat === 'final') SONS.finale()
}

let etatAvant = ''
let minuteurChoix = null

ecouter((msg) => {
  if (msg.type !== 'adulte') return
  sonPour(msg.etat, etatAvant)
  etatAvant = msg.etat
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