import './style/projection.css'


const canal = new BroadcastChannel('mon-canal')
const piece = document.querySelector('#piece')
const txtGravite = document.querySelector('#gravite')
const NS = 'http://www.w3.org/2000/svg'

// =====================================================
// Les 4 escaliers de la pièce
// - x, y : position dans la pièce
// - rotation : sens dans lequel l'escalier est dessiné
// - cran : angle de la roue pour lequel cet escalier devient "droit"
// =====================================================
const ESCALIERS = [
  { x: -80, y: 80,  rotation: 0,   cran: 0,   couleur: '#e8e8ee', nom: 'départ' },
  { x: 80,  y: 80,  rotation: -90, cran: 90,  couleur: '#2f6fdb', nom: 'axe 1 (bleu)' },
  { x: 80,  y: -80, rotation: 180, cran: 180, couleur: '#c8902e', nom: 'axe 2 (ocre)' },
  { x: -80, y: -80, rotation: 90,  cran: 270, couleur: '#3a9d5d', nom: 'axe 3 (vert)' },
]
const TOLERANCE = 15   // en degrés : à ±15° du cran, l'escalier s'allume

// =====================================================
// Dessin
// =====================================================
function creer(tag, attributs = {}) {
  const el = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attributs)) el.setAttribute(k, v)
  return el
}

// Un escalier de n marches, centré sur (0,0), qui monte vers la droite
function pointsEscalier(n = 5, largeur = 22, hauteur = 18, epaisseur = 16) {
  const pts = [[0, epaisseur], [0, 0]]
  for (let i = 0; i < n; i++) {
    pts.push([i * largeur, -(i + 1) * hauteur])
    pts.push([(i + 1) * largeur, -(i + 1) * hauteur])
  }
  pts.push([n * largeur, -n * hauteur + epaisseur])
  // on recentre pour que la rotation se fasse autour du milieu
  const dx = (n * largeur) / 2
  const dy = (-n * hauteur + epaisseur) / 2
  return pts.map(([x, y]) => `${x - dx},${y - dy}`).join(' ')
}

// Un petit personnage debout, les pieds en (x, y)
function personnage(x, y) {
  const g = creer('g', { class: 'personnage', transform: `translate(${x},${y})` })
  g.append(
    creer('circle', { cx: 0, cy: -27, r: 5 }),
    creer('line', { x1: 0, y1: -22, x2: 0, y2: -10 }),   // corps
    creer('line', { x1: 0, y1: -10, x2: -5, y2: 0 }),    // jambes
    creer('line', { x1: 0, y1: -10, x2: 5, y2: -2 }),
    creer('line', { x1: 0, y1: -19, x2: -6, y2: -13 }),  // bras
    creer('line', { x1: 0, y1: -19, x2: 6, y2: -14 }),
  )
  return g
}

function dessinerPiece() {
  // murs + paliers
  piece.append(
    creer('rect', { class: 'mur', x: -170, y: -170, width: 340, height: 340 }),
    creer('rect', { class: 'palier', x: -12, y: -170, width: 24, height: 70 }),
    creer('rect', { class: 'palier', x: -12, y: 100, width: 24, height: 70 }),
    creer('rect', { class: 'palier', x: -170, y: -12, width: 70, height: 24 }),
    creer('rect', { class: 'palier', x: 100, y: -12, width: 70, height: 24 }),
    creer('rect', { class: 'palier', x: -14, y: -14, width: 28, height: 28 }),
  )

  // escaliers
  for (const e of ESCALIERS) {
    const g = creer('g', {
      class: 'escalier',
      transform: `translate(${e.x},${e.y}) rotate(${e.rotation})`,
      style: `--couleur:${e.couleur}`,
    })
    g.append(creer('polygon', { points: pointsEscalier() }))
    g.append(personnage(0, -17))   // debout sur la 3e marche
    piece.append(g)
    e.element = g
  }
}

// =====================================================
// Réaction à la roue
// =====================================================

// écart entre deux angles, entre 0 et 180 (ex : 355° et 5° → 10°)
function ecart(a, b) {
  const d = Math.abs((((a - b) % 360) + 360) % 360)
  return Math.min(d, 360 - d)
}

let escalierActif = null

function mettreAJour(angle, echelle) {
  // 1. toute la pièce tourne avec la roue
  piece.setAttribute('transform', `rotate(${angle}) scale(${echelle})`)

  // 2. quel escalier est "dans le bon sens" ?
  const actif = ESCALIERS.find((e) => ecart(angle, e.cran) <= TOLERANCE) ?? null

  if (actif !== escalierActif) {          // on ne touche au DOM que si ça change
    for (const e of ESCALIERS) e.element.classList.toggle('actif', e === actif)
    txtGravite.textContent = actif ? `Gravité : ${actif.nom}` : 'Gravité : —'
    txtGravite.style.color = actif ? actif.couleur : '#8a90a0'
    escalierActif = actif
  }
}

canal.addEventListener('message', (e) => {
  const { angle, echelle } = e.data
  mettreAJour(angle, echelle)
})

dessinerPiece()
mettreAJour(0, 1)