import './style/cercle.css'

const canal = new BroadcastChannel('mon-canal')
const cercle = document.querySelector('#cercle')
const info = document.querySelector('#info')

// ---------- État du cercle
let angle = 0      // en degrés
let echelle = 1    // 1 = taille normale

// ---------- Doigts posés : pointerId -> { x, y }
const pointeurs = new Map()

// ---------- Pour le geste en cours
let dernierAngleGeste = 0   // angle mesuré au move précédent
let distanceDepart = 0      // écart entre les 2 doigts au début du pincement
let echelleDepart = 1

// ---------- Pour l'inertie
let vitesse = 0             // degrés par milliseconde
let dernierTemps = 0
let animation = null

// =====================================================
// Outils
// =====================================================
function centreDuCercle() {
  const r = cercle.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

function enDegres(dx, dy) {
  return (Math.atan2(dy, dx) * 180) / Math.PI
}

// Angle "du geste" :
// - 1 doigt  : angle entre le centre du cercle et le doigt
// - 2 doigts : angle de la droite qui relie les deux doigts
function angleDuGeste() {
  const p = [...pointeurs.values()]
  if (p.length === 1) {
    const c = centreDuCercle()
    return enDegres(p[0].x - c.x, p[0].y - c.y)
  }
  return enDegres(p[1].x - p[0].x, p[1].y - p[0].y)
}

function distanceEntreDeuxDoigts() {
  const [a, b] = [...pointeurs.values()]
  return Math.hypot(b.x - a.x, b.y - a.y)
}

// Quand le nombre de doigts change, on repart de la position actuelle
// (sinon le cercle "saute")
function nouveauDepart() {
  if (pointeurs.size === 0) return
  dernierAngleGeste = angleDuGeste()
  if (pointeurs.size >= 2) {
    distanceDepart = distanceEntreDeuxDoigts()
    echelleDepart = echelle
  }
}

function appliquer() {
  cercle.style.transform = `rotate(${angle}deg) scale(${echelle})`
  info.textContent = `doigts : ${pointeurs.size} · angle : ${Math.round(angle)}° · échelle : ${echelle.toFixed(2)}`
  canal.postMessage({ angle, echelle })   // → la fenêtre VP fait pareil
}

// =====================================================
// 1. DÉBUT du geste : pointerdown
// =====================================================
cercle.addEventListener('pointerdown', (e) => {
  pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY })
  cercle.setPointerCapture(e.pointerId)  // 3. on garde le doigt même s'il sort du cercle

  cancelAnimationFrame(animation)        // on attrape le cercle : l'inertie s'arrête
  vitesse = 0
  dernierTemps = e.timeStamp
  nouveauDepart()
  appliquer()
})

// =====================================================
// 2. DÉPLACEMENT : pointermove
// =====================================================
cercle.addEventListener('pointermove', (e) => {
  if (!pointeurs.has(e.pointerId)) return       // doigt qui n'a pas commencé sur le cercle
  pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY })

  // --- Rotation (1 ou 2 doigts)
  const a = angleDuGeste()
  let delta = a - dernierAngleGeste
  delta = ((delta + 540) % 360) - 180          // évite le saut de 179° à -179°
  dernierAngleGeste = a
  angle += delta

  // --- Vitesse de rotation, pour l'inertie (moyenne lissée)
  const dt = Math.max(e.timeStamp - dernierTemps, 1)
  vitesse = 0.7 * vitesse + 0.3 * (delta / dt)
  dernierTemps = e.timeStamp

  // --- 4. Pincement (2 doigts seulement)
  if (pointeurs.size >= 2) {
    const zoom = distanceEntreDeuxDoigts() / distanceDepart
    echelle = Math.min(Math.max(echelleDepart * zoom, 0.4), 2.5)
  }

  appliquer()
})

// =====================================================
// FIN du geste : pointerup / pointercancel
// =====================================================
function finDuDoigt(e) {
  if (!pointeurs.has(e.pointerId)) return
  pointeurs.delete(e.pointerId)

  if (pointeurs.size > 0) {
    nouveauDepart()          // il reste un doigt : on continue avec lui
  } else {
    // Si le doigt était immobile avant de partir, pas d'élan
    if (e.timeStamp - dernierTemps > 80) vitesse = 0
    lancerInertie()
  }
  appliquer()
}
cercle.addEventListener('pointerup', finDuDoigt)
cercle.addEventListener('pointercancel', finDuDoigt)

// =====================================================
// INERTIE : le cercle continue de tourner et ralentit
// =====================================================
const FROTTEMENT = 0.997   // plus proche de 1 = tourne plus longtemps

function lancerInertie() {
  let precedent = performance.now()

  function etape(maintenant) {
    const dt = maintenant - precedent
    precedent = maintenant

    angle += vitesse * dt
    vitesse *= Math.pow(FROTTEMENT, dt)   // freinage indépendant du nombre d'images/s
    appliquer()

    if (Math.abs(vitesse) > 0.002) animation = requestAnimationFrame(etape)
  }
  animation = requestAnimationFrame(etape)
}

appliquer()