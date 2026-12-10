import { envoyer } from './canal.js'
import { allerVers } from './navigation.js'
import { creerRoue } from './roue.js'

document.querySelector('#retour').addEventListener('pointerup', () => allerVers('accueil'))

creerRoue(document.querySelector('#roue'), (angle) => {
  envoyer({ type: 'angle', angle })
})