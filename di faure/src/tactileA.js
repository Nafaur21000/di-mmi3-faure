import { envoyer } from './canal.js'
import { allerVers } from './navigation.js'

document.querySelector('#retour').addEventListener('click', () => allerVers('accueil'))

// ---------- La roue à deux doigts
const roue = document.querySelector('#roue')
const volant = document.querySelector('#volant')

let angle = 0              // angle actuel de la roue
let angleDoigts = 0        // angle entre les 2 doigts au mouvement précédent
const doigts = new Map()   // numéro du doigt → position

function angleEntreLesDoigts() {
  const [a, b] = [...doigts.values()]
  return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI
}

roue.addEventListener('pointerdown', (e) => {
  roue.setPointerCapture(e.pointerId)
  doigts.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (doigts.size === 2) angleDoigts = angleEntreLesDoigts()
})

roue.addEventListener('pointermove', (e) => {
  if (!doigts.has(e.pointerId)) return
  doigts.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (doigts.size !== 2) return

  const nouvelAngle = angleEntreLesDoigts()
  let difference = nouvelAngle - angleDoigts
  if (difference > 180) difference -= 360
  if (difference < -180) difference += 360
  angle += difference
  angleDoigts = nouvelAngle

  volant.setAttribute('transform', `rotate(${angle})`)
  envoyer({ type: 'angle', angle })
})

function doigtLeve(e) { doigts.delete(e.pointerId) }
roue.addEventListener('pointerup', doigtLeve)
roue.addEventListener('pointercancel', doigtLeve)