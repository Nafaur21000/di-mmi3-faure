import { envoyer } from './canal.js'
import { allerVers } from './navigation.js'

document.querySelector('#retour').addEventListener('click', () => allerVers('accueil'))

document.querySelector('#bouton').addEventListener('click', () => {
  envoyer({ type: 'touche' })
})