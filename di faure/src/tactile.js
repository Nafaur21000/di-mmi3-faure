import { envoyer } from './canal.js'

const cercle = document.querySelector('#cercle')

let angle = 0          // angle actuel du cercle
let angleDoigt = 0     // angle du doigt au mouvement précédent
let doigtPose = false

// Angle du doigt par rapport au centre du cercle (en degrés)
function calculerAngle(e) {
  const r = cercle.getBoundingClientRect()
  const cx = r.left + r.width / 2
  const cy = r.top + r.height / 2
  return Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI
}

// 1. Le doigt se pose
cercle.addEventListener('pointerdown', (e) => {
  cercle.setPointerCapture(e.pointerId) // on garde le doigt même s'il sort du cercle
  doigtPose = true
  angleDoigt = calculerAngle(e)
})

// 2. Le doigt bouge
cercle.addEventListener('pointermove', (e) => {
  if (!doigtPose) return

  const nouvelAngle = calculerAngle(e)
  let difference = nouvelAngle - angleDoigt
  if (difference > 180) difference -= 360   // évite un saut quand on passe de 179° à -179°
  if (difference < -180) difference += 360

  angle += difference
  angleDoigt = nouvelAngle

  cercle.style.transform = `rotate(${angle}deg)`
  envoyer(angle)                            // → la projection
})

// 3. Le doigt se lève
cercle.addEventListener('pointerup', () => {
  doigtPose = false
})