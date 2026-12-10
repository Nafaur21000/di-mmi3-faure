import { ecouter } from './canal.js'
import { suivreLaTable } from './navigation.js'

suivreLaTable()

const texte = document.querySelector('#texte')
const compteur = document.querySelector('#compteur')
let nombre = 0

ecouter((msg) => {
  if (msg.type !== 'touche') return
  nombre++
  texte.textContent = 'Reçu !'
  compteur.textContent = `${nombre} fois`
  // petit rebond à chaque toucher
  texte.classList.remove('rebond')
  void texte.offsetWidth
  texte.classList.add('rebond')
})