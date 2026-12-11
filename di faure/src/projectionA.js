import { envoyer, ecouter } from './canal.js'
import { suivreLaTable } from './navigation.js'

suivreLaTable()

// =============================================================
// Les personnages de la gravure.
// Positions mesurées sur une grille de 324 de large (ton image fait 3699 × 3543 px :
// on garde les mêmes proportions, donc ça marche quelle que soit sa taille).
// gravite : 0 = à l'endroit pour nous · 90 = tête vers la gauche · 270 = tête vers la droite
// (= l'angle dont il faut tourner l'œuvre pour les remettre à l'endroit)
// =============================================================
const IMAGE = { largeur: 324, hauteur: 324 * 3543 / 3699 }

const PERSONNAGES = [
  { id: 'haut-centre', x: 110, y: 40, l: 34, h: 30, gravite: 90 },
  { id: 'gauche-assis', x: 37, y: 66, l: 28, h: 18, gravite: 90 },
  { id: 'centre', x: 136, y: 130, l: 34, h: 30, gravite: 90 },
  { id: 'bas-gauche', x: 52, y: 244, l: 48, h: 22, gravite: 90 },
  { id: 'droite', x: 186, y: 196, l: 44, h: 24, gravite: 270 },
  { id: 'table', x: 268, y: 198, l: 36, h: 44, gravite: 270 },
  { id: 'haut-droite', x: 248, y: 70, l: 20, h: 32, gravite: 0 },
  { id: 'bas-centre', x: 163, y: 240, l: 26, h: 52, gravite: 0 },
  { id: 'balcon', x: 96, y: 110, l: 24, h: 30, gravite: 0 },
]

// Le parcours : un personnage guide par gravité, dans cet ordre
const ETAPES = [
  {
    guide: 'haut-centre', couleur: '#2f6fdb', titre: 'L’artiste',
    texte: 'Maurits Cornelis Escher (1898 – 1972) est un graveur néerlandais. Il dessine des mondes impossibles qui obéissent pourtant à des règles très précises, presque mathématiques.',
  },
  {
    guide: 'droite', couleur: '#c8902e', titre: 'L’œuvre',
    texte: 'Relativité est une lithographie de 1953. Seize personnages sans visage vivent dans un même bâtiment relié par sept escaliers.',
  },
  {
    guide: 'bas-centre', couleur: '#3a9d5d', titre: 'Le principe',
    texte: 'Trois gravités, à angle droit (90°) les unes des autres. Ce qui est un mur pour l’un est un sol pour l’autre. Six personnages vivent dans un monde, cinq dans chacun des deux autres.',
  },
]

// Réglages
const TOLERANCE = 12        // ±12° autour de la bonne position
const STABLE_MS = 600       // il faut rester immobile 0,6 s pour que ça compte
const VITESSE_MAX = 110     // au-delà de 110°/s, le personnage perd l'équilibre
const CHUTE_APRES = 180     // ms de "trop vite" avant qu'il tombe
const DEPASSEMENT = 40      // s'il était presque à l'endroit et qu'on tourne 40° trop loin : il tombe
const DUREE_CARTE = 7000    // temps de lecture d'une découverte

// =============================================================
// Outils
// =============================================================
const $ = (s) => document.querySelector(s)
const oeuvre = $('#oeuvre')
const calque = $('#calque')
function ecart(a, b) {
  const d = (((a - b) % 360) + 360) % 360
  return Math.min(d, 360 - d)
}
function tourner([x, y], deg) {
  const r = deg * Math.PI / 180
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]
}

// =============================================================
// Découper les personnages : chaque personnage = un morceau de l'image,
// posé exactement au-dessus de l'original, avec un "trou" flou en dessous
// (on ne voit le trou que quand le personnage s'en va).
// =============================================================
function morceau(p, classe) {
  const el = document.createElement('div')
  el.className = classe
  el.style.left = `${(p.x / IMAGE.largeur) * 100}%`
  el.style.top = `${(p.y / IMAGE.hauteur) * 100}%`
  el.style.width = `${(p.l / IMAGE.largeur) * 100}%`
  el.style.height = `${(p.h / IMAGE.hauteur) * 100}%`
  el.style.backgroundSize = `${(IMAGE.largeur / p.l) * 100}% ${(IMAGE.hauteur / p.h) * 100}%`
  el.style.backgroundPosition = `${(p.x / (IMAGE.largeur - p.l)) * 100}% ${(p.y / (IMAGE.hauteur - p.h)) * 100}%`
  calque.append(el)
  return el
}
for (const p of PERSONNAGES) {
  p.trou = morceau(p, 'trou')
  p.el = morceau(p, 'personnage')
}
// le halo qui entoure le personnage guide
const halo = document.createElement('div')
halo.id = 'halo'
calque.append(halo)
function placerHalo(p) {
  const marge = 6
  halo.style.left = `${((p.x - marge) / IMAGE.largeur) * 100}%`
  halo.style.top = `${((p.y - marge) / IMAGE.hauteur) * 100}%`
  halo.style.width = `${((p.l + 2 * marge) / IMAGE.largeur) * 100}%`
  halo.style.height = `${((p.h + 2 * marge) / IMAGE.hauteur) * 100}%`
}
const trouver = (id) => PERSONNAGES.find((p) => p.id === id)

// =============================================================
// État
// =============================================================
let angle = 0
let etat = 'intro'          // intro → cherche → (chute) → trouve → … → final
let etape = 0
let vitesse = 0             // °/s, lissée
let tropVite = 0            // ms passées à tourner trop vite
let immobile = 0            // ms passées à la bonne position sans bouger
let aEteProche = false      // on est passé près de la bonne position
let dernierAngle = 0
let dernierSignal = ''

ecouter((msg) => {
  if (msg.type === 'angle') {
    angle = msg.angle
    if (etat === 'intro') commencer()        // dès qu'on touche la roue, ça commence
  }
})

function signaler(e) {
  if (e === dernierSignal) return
  dernierSignal = e
  envoyer({ type: 'adulte', etat: e })
}

function consigne(titre, texte = '') {
  $('#consigne-titre').textContent = titre
  $('#consigne-texte').textContent = texte
  $('#consigne').classList.toggle('visible', !!titre)
}

// ---------- les étapes
function intro() {
  etat = 'intro'; etape = 0
  document.body.className = ''
  for (const p of PERSONNAGES) { p.el.className = 'personnage'; p.el.style.transform = ''; p.el.style.opacity = 1 }
  consigne('Remettez-le à l’endroit', 'Tournez la roue à deux doigts… doucement.')
  $('#carte').classList.remove('visible')
}

function commencer() { chercher(0) }

function chercher(n) {
  etat = 'cherche'; etape = n; immobile = 0; tropVite = 0; aEteProche = false
  const e = ETAPES[n]
  document.body.className = 'focus'
  document.body.style.setProperty('--couleur', e.couleur)
  for (const p of PERSONNAGES) p.el.classList.toggle('guide', p.id === e.guide)
  placerHalo(trouver(e.guide))
  consigne(`${n + 1} / ${ETAPES.length}`, 'Remettez ce personnage à l’endroit, doucement.')
  $('#carte').classList.remove('visible')
  signaler('cherche')
}

function trouve() {
  etat = 'trouve'
  const e = ETAPES[etape]
  const guide = trouver(e.guide)
  guide.el.classList.add('vivant')
  // toute sa "famille" (même gravité) s'allume aussi
  for (const p of PERSONNAGES) if (p.gravite === guide.gravite) p.el.classList.add('famille')
  consigne('')
  $('#carte-titre').textContent = e.titre
  $('#carte-texte').textContent = e.texte
  $('#carte').style.setProperty('--couleur', e.couleur)
  $('#carte').classList.add('visible')
  signaler('trouve')
  setTimeout(() => {
    guide.el.classList.remove('vivant', 'guide')
    if (etape + 1 < ETAPES.length) chercher(etape + 1)
    else final()
  }, DUREE_CARTE)
}

// ---------- il tombe : il se décroche de la gravure, puis chute hors de l'écran
function chute(raison) {
  etat = 'chute'
  const guide = trouver(ETAPES[etape].guide)
  signaler('chute')
  consigne(raison === 'loin' ? 'Trop loin !' : 'Trop brusque !', 'Il est tombé… Il revient. Recommencez, en douceur.')
  guide.trou.style.opacity = 1                    // on voit le "trou" qu'il laisse dans la gravure
  guide.el.classList.add('decroche')
  document.body.classList.add('en-chute')            // le halo disparaît : il n'y a plus personne dedans
  oeuvre.classList.add('secousse')
  poussiere(guide)

  const taille = oeuvre.getBoundingClientRect().width
  const bas = tourner([0, 1], -angle)             // "le bas de l'écran", vu depuis l'œuvre tournée
  const cote = tourner([1, 0], -angle)            // un peu de côté, pour que ça ait l'air naturel
  const derive = (Math.random() < 0.5 ? -1 : 1) * 0.15
  const sens = Math.random() < 0.5 ? -1 : 1
  const t0 = performance.now()

  const anim = (t) => {
    const k = (t - t0) / 1000
    if (k < 0.35) {
      // 1. il se décroche : il tremble fort et se soulève du papier
      const tremble = Math.sin(k * 90) * 12 * (1 - k / 0.35)
      guide.el.style.transform = `rotate(${tremble}deg) scale(${1 + k * 0.5})`
    } else {
      // 2. il tombe : de plus en plus vite, en tournoyant
      const c = k - 0.35
      const dist = 0.8 * taille * c * c
      const dx = bas[0] * dist + cote[0] * dist * derive
      const dy = bas[1] * dist + cote[1] * dist * derive
      guide.el.style.transform = `translate(${dx}px, ${dy}px) rotate(${sens * c * 420}deg) scale(${1.17 + c * 0.6})`
      guide.el.style.opacity = Math.max(1 - c / 1.6, 0)
    }
    if (k < 1.95) requestAnimationFrame(anim)
    else setTimeout(() => {                       // il réapparaît doucement à sa place
      oeuvre.classList.remove('secousse')
      document.body.classList.remove('en-chute')
      guide.el.classList.remove('decroche')
      guide.el.style.transform = ''
      guide.el.style.opacity = 1
      guide.trou.style.opacity = 0
      chercher(etape)
    }, 900)
  }
  requestAnimationFrame(anim)
}

// petit nuage de poussière là où il se décroche
function poussiere(p) {
  for (let i = 0; i < 10; i++) {
    const grain = document.createElement('span')
    grain.className = 'grain'
    grain.style.left = `${((p.x + p.l / 2) / IMAGE.largeur) * 100}%`
    grain.style.top = `${((p.y + p.h / 2) / IMAGE.hauteur) * 100}%`
    const a = Math.random() * Math.PI * 2, d = 2 + Math.random() * 4
    grain.style.setProperty('--dx', `${Math.cos(a) * d}vmin`)
    grain.style.setProperty('--dy', `${Math.sin(a) * d}vmin`)
    calque.append(grain)
    setTimeout(() => grain.remove(), 900)
  }
}

// ---------- moment clé : les trois mondes ensemble
function final() {
  etat = 'final'
  document.body.className = 'final'
  for (const p of PERSONNAGES) {
    p.el.className = 'personnage famille vivant'
    p.el.style.setProperty('--couleur', ETAPES.find((e) => trouver(e.guide).gravite === p.gravite).couleur)
  }
  consigne('Trois gravités. Une seule image.', 'Aucun personnage n’est à l’envers : chacun a son propre « bas ». Un petit quiz vous attend sur la table…')
  $('#carte').classList.remove('visible')
  signaler('final')
  setTimeout(intro, 20000)
}

// =============================================================
// Boucle (60 fois par seconde)
// =============================================================
let precedent = performance.now()
function boucle(t) {
  const dt = Math.max(t - precedent, 1)
  precedent = t
  oeuvre.style.transform = `rotate(${angle}deg)`

  // vitesse de rotation (°/s), lissée
  let delta = angle - dernierAngle
  dernierAngle = angle
  vitesse = vitesse * 0.85 + Math.abs(delta / dt * 1000) * 0.15

  if (etat === 'cherche') {
    const guide = trouver(ETAPES[etape].guide)
    const niveau = Math.min(vitesse / VITESSE_MAX, 1.3)     // 1 = limite
    $('#jauge-niveau').style.width = `${Math.min(niveau, 1) * 100}%`
    $('#jauge').classList.toggle('danger', niveau > 0.75)

    // il vacille d'autant plus qu'on tourne vite
    const vacille = Math.sin(t / 40) * 14 * Math.max(niveau - 0.3, 0)
    guide.el.style.transform = `rotate(${vacille}deg)`

    const distance = ecart(angle, guide.gravite)
    if (distance <= TOLERANCE * 1.5) aEteProche = true

    if (vitesse > VITESSE_MAX) {
      tropVite += dt
      signaler('trop-vite')
      if (tropVite > CHUTE_APRES) chute('vite')
    } else if (aEteProche && distance > DEPASSEMENT) {
      chute('loin')                                         // il était presque à l'endroit, on a dépassé
    } else {
      tropVite = Math.max(tropVite - dt, 0)
      // à la bonne position et sans bouger → trouvé
      if (ecart(angle, guide.gravite) <= TOLERANCE && vitesse < 20) {
        immobile += dt
        if (immobile > STABLE_MS) { guide.el.style.transform = ''; trouve() }
      } else immobile = 0
      signaler(ecart(angle, guide.gravite) <= TOLERANCE * 2 ? 'proche' : 'cherche')
    }
  } else {
    $('#jauge-niveau').style.width = '0%'
  }
  document.body.classList.toggle('jauge-visible', etat === 'cherche')

  requestAnimationFrame(boucle)
}

intro()
requestAnimationFrame(boucle)