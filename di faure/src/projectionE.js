import { envoyer, ecouter } from './canal.js'
import { suivreLaTable } from './navigation.js'
import { PERSONNAGES, decouper, placer } from './personnages.js'

suivreLaTable()

// =============================================================
// Réglages du jeu
// =============================================================
const NB_ESCALIERS = 6        // 6 escaliers → 5 murs à transformer en sol
const W = 34, H = 22          // largeur et hauteur d'une marche
const ZOOM = 1.6              // la caméra est proche du voyageur
// Les 3 niveaux : on choisit au début (tortue, lapin, fusée).
// Dans chaque niveau la vitesse reste progressive : chaque escalier est plus rapide que le précédent.
//   duree        : ms pour traverser le 1er escalier
//   acceleration : 0.9 = l'escalier suivant prend 10 % de temps en moins
//   tolerance    : de combien de degrés on peut se tromper sur le quart de tour
//   attenteBord  : combien de temps il hésite au bord du vide avant de tomber
const NIVEAUX = {
  tortue: { duree: 7500, acceleration: 0.94, tolerance: 35, attenteBord: 1200 },
  lapin: { duree: 5200, acceleration: 0.90, tolerance: 25, attenteBord: 500 },
  fusee: { duree: 3500, acceleration: 0.78, tolerance: 20, attenteBord: 250 },
}
let reglages = NIVEAUX.lapin
const VIES = 3
const COULEURS = ['#2f6fdb', '#c8902e', '#3a9d5d', '#c0392b', '#8e44ad', '#16a085']
// les habitants du tableau qu'on gagne, un par mur franchi (voir personnages.js)
const HABITANTS = ['haut-centre', 'droite', 'bas-centre', 'bas-gauche', 'table']

// =============================================================
// Outils
// =============================================================
const NS = 'http://www.w3.org/2000/svg'
const $ = (s) => document.querySelector(s)
function creer(tag, attributs, parent) {
  const el = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attributs)) el.setAttribute(k, v)
  parent.append(el)
  return el
}
const pts = (l) => l.map((p) => p.join(',')).join(' ')
function tourner([x, y], deg) {
  const a = deg * Math.PI / 180
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
}
function ecart(a, b) {
  const d = (((a - b) % 360) + 360) % 360
  return Math.min(d, 360 - d)
}

// =============================================================
// Le chemin : chaque escalier a SA gravité.
// Au bout d'un escalier, le mur d'en face devient le sol du suivant
// (il faut tourner la roue de 90° pour que ce mur passe "en bas").
// =============================================================
const ESCALIERS = []
let depart = [0, 0]
for (let s = 0; s < NB_ESCALIERS; s++) {
  const haut = tourner([0, -1], -90 * s)
  const avant = tourner([1, 0], -90 * s)
  const P = (a, b) => [depart[0] + avant[0] * a + haut[0] * b, depart[1] + avant[1] * a + haut[1] * b]
  const marches = 4 + s, palier = 50 + 40 * s     // de plus en plus grand : pas de chevauchement
  const longueur = palier + marches * W
  ESCALIERS.push({ s, haut, avant, P, marches, palier, longueur, couleur: COULEURS[s % COULEURS.length] })
  const fin = P(longueur, marches * H)
  depart = [fin[0] + avant[0] * 40, fin[1] + avant[1] * 40]
}

function surLEscalier(e, d) {
  if (d <= e.palier) return e.P(d, 0)
  const u = (d - e.palier) / W
  const k = Math.min(Math.floor(u), e.marches - 1)
  return e.P(d, (k + 1) * H)
}

// ---------- dessin d'un escalier en volume, façon gravure
function dessinerEscalier(e) {
  const { P, palier, marches } = e
  const g = creer('g', { class: 'escalier', style: `--couleur:${e.couleur}` }, $('#chemin'))
  const E = 26

  const m = palier / 2   // une arche dans le mur du fond
  creer('path', { class: 'mur', d: `M${P(m - 30, 0)} L${P(m - 30, 90)} L${P(m + 30, 90)} L${P(m + 30, 0)} Z` }, $('#decor'))
  creer('path', { class: 'porte', d: `M${P(m - 18, 0)} L${P(m - 18, 50)} Q${P(m - 18, 72)} ${P(m, 72)} Q${P(m + 18, 72)} ${P(m + 18, 50)} L${P(m + 18, 0)} Z` }, $('#decor'))

  const corps = [P(0, -E), P(0, 0), P(palier, 0)]
  for (let k = 0; k < marches; k++) corps.push(P(palier + k * W, (k + 1) * H), P(palier + (k + 1) * W, (k + 1) * H))
  corps.push(P(e.longueur, marches * H - E))
  creer('polygon', { class: 'corps', points: pts(corps) }, g)

  creer('line', { class: 'marche', x1: P(0, 0)[0], y1: P(0, 0)[1], x2: P(palier, 0)[0], y2: P(palier, 0)[1] }, g)
  const tetes = []
  for (let k = 0; k < marches; k++) {
    const a = P(palier + k * W, (k + 1) * H), b = P(palier + (k + 1) * W, (k + 1) * H)
    creer('line', { class: 'marche', x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, g)
    const pied = P(palier + k * W + W / 2, (k + 1) * H), tete = P(palier + k * W + W / 2, (k + 1) * H + 30)
    creer('line', { class: 'balustre', x1: pied[0], y1: pied[1], x2: tete[0], y2: tete[1] }, g)
    tetes.push(tete)
  }
  creer('polyline', { class: 'rampe', points: pts(tetes) }, g)

  // le bout de l'escalier : une ligne rouge pointillée = "attention, le vide"
  const b1 = P(e.longueur, marches * H), b2 = P(e.longueur, marches * H + 60)
  creer('line', { class: 'vide', x1: b1[0], y1: b1[1], x2: b2[0], y2: b2[1] }, g)
}

// ---------- décor : des escaliers d'autres gravités, avec leurs habitants immobiles
function dessinerDecor(e) {
  const { P, palier } = e
  const a = P(palier + 60, 150), autreHaut = tourner(e.haut, 90)
  const Q = (u, v) => [a[0] + e.haut[0] * u + autreHaut[0] * v, a[1] + e.haut[1] * u + autreHaut[1] * v]
  const z = [Q(0, -14), Q(0, 0)]
  for (let k = 0; k < 4; k++) z.push(Q(k * 26, (k + 1) * 18), Q((k + 1) * 26, (k + 1) * 18))
  z.push(Q(104, 72 - 14))
  creer('polygon', { class: 'corps lointain', points: pts(z) }, $('#decor'))
  personnage($('#decor'), 'habitant').placer(Q(2.5 * 26, 3 * 18), Math.atan2(autreHaut[0], -autreHaut[1]) * 180 / Math.PI)
}

function dessinerPorte() {
  const e = ESCALIERS.at(-1)
  const { P } = e
  const L = e.longueur, h = e.marches * H
  creer('path', {
    class: 'sortie',
    d: `M${P(L - 50, h)} L${P(L - 50, h + 60)} Q${P(L - 50, h + 85)} ${P(L - 25, h + 85)} Q${P(L, h + 85)} ${P(L, h + 60)} L${P(L, h)} Z`,
  }, $('#decor'))
}

// =============================================================
// Personnage
// =============================================================
function personnage(parent, classe) {
  const g = creer('g', { class: `perso ${classe}` }, parent)
  const corps = creer('g', {}, g)
  const bg = creer('line', { x1: -5, y1: -29, x2: -8, y2: -16 }, corps)     // bras derrière
  const jg = creer('line', { x1: -3, y1: -14, x2: -5, y2: 0 }, corps)
  const jd = creer('line', { x1: 3, y1: -14, x2: 5, y2: 0 }, corps)
  creer('path', { class: 'tunique', d: 'M-6,-32 Q0,-35 6,-32 L9,-13 L-9,-13 Z' }, corps)
  const bd = creer('line', { x1: 5, y1: -29, x2: 8, y2: -16 }, corps)       // bras devant
  const tete = creer('ellipse', { class: 'tete', cx: 0, cy: -40, rx: 6.5, ry: 7.5 }, corps)
  const alerte = creer('text', { class: 'alerte', x: 0, y: -56 }, corps)
  alerte.textContent = '!'
  return {
    g,
    placer([x, y], r) { g.setAttribute('transform', `translate(${x},${y}) rotate(${r})`) },
    marcher(phase) {
      const s = Math.sin(phase) * 5
      jg.setAttribute('x2', -3 - s); jd.setAttribute('x2', 3 + s)              // jambes
      bg.setAttribute('x2', -6 + s * 0.9); bd.setAttribute('x2', 6 - s * 0.9)  // bras en opposition
      tete.setAttribute('cy', -40 - Math.abs(Math.cos(phase)) * 1.5)            // la tête monte et descend
    },
    vaciller(a, danger) { corps.setAttribute('transform', `rotate(${a})`); g.classList.toggle('danger', danger) },
  }
}

ESCALIERS.forEach((e) => { dessinerEscalier(e); if (e.s % 2 === 0) dessinerDecor(e) })
dessinerPorte()
const voyageur = personnage($('#acteurs'), 'voyageur')

// =============================================================
// État du jeu
//  attente → marche ⇄ bord → chute → rate → marche …
//                                                       → victoire
// =============================================================
let angle = 0             // angle brut de la roue (reçu de la table)
let base = 0              // angle de la roue quand on (re)commence → la pièce est "droite"
let etat = 'attente'
let s = 0                 // escalier actuel
let d = 0                 // distance parcourue sur cet escalier
let duree = reglages.duree
let tempsAuBord = 0
let etoiles = 0
let vies = VIES
let dernierSignal = ''
let camera = surLEscalier(ESCALIERS[0], 0)

const angleJeu = () => angle - base   // l'angle qui compte pour le jeu

ecouter((msg) => {
  if (msg.type === 'angle') angle = msg.angle
  // deux mains posées sur la roue → on commence
  if (msg.type === 'doigts' && msg.n >= 2 && etat === 'attente') commencer()
  // la table vient de s'ouvrir : on lui redit où on en est
  if (msg.type === 'hello') { const e = dernierSignal; dernierSignal = ''; signaler(e) }
  // le niveau est choisi sur la table
  if (msg.type === 'niveau' && etat === 'niveau' && NIVEAUX[msg.niveau]) choisirNiveau(msg.niveau)
})

// le son est joué par la table (c'est elle qu'on touche, donc le navigateur l'autorise)
function son(nom) { envoyer({ type: 'son', nom }) }

function signaler(etatJeu) {
  if (etatJeu === dernierSignal) return
  dernierSignal = etatJeu
  envoyer({ type: 'jeu', etat: etatJeu })
}

function majHud() {
  $('#etoiles').innerHTML = Array.from({ length: NB_ESCALIERS - 1 }, (_, i) =>
    `<span class="${i < etoiles ? 'gagnee' : ''}">★</span>`).join('')
  $('#coeurs').innerHTML = Array.from({ length: VIES }, (_, i) =>
    `<span class="${i < vies ? '' : 'perdu'}">♥</span>`).join('')
  majCarnet()
}

// ---------- le carnet : une case par habitant à retrouver
function majCarnet() {
  const carnet = $('#carnet')
  carnet.replaceChildren()
  HABITANTS.forEach((id, i) => {
    const caseCarnet = document.createElement('div')
    caseCarnet.className = 'case' + (i < etoiles ? ' trouve' : '')
    if (i < etoiles) {
      const vignette = document.createElement('div')
      vignette.className = 'vignette'
      decouper(vignette, PERSONNAGES.find((p) => p.id === id))
      caseCarnet.append(vignette)
    } else caseCarnet.textContent = '?'
    carnet.append(caseCarnet)
  })
}

// ---------- un habitant du tableau s'envole depuis le voyageur jusqu'au carnet
function envolerHabitant(i) {
  const p = PERSONNAGES.find((q) => q.id === HABITANTS[i])
  const vole = document.createElement('div')
  vole.className = 'vignette volante'
  decouper(vole, p)
  document.body.append(vole)
  const cible = $('#carnet').children[i].getBoundingClientRect()
  requestAnimationFrame(() => {
    vole.style.left = `${cible.left}px`
    vole.style.top = `${cible.top}px`
    vole.style.width = `${cible.width}px`
    vole.style.height = `${cible.height}px`
    vole.style.transform = 'rotate(360deg)'
  })
  setTimeout(() => { vole.remove(); majHud(); son('etoile') }, 900)
}

// ---------- petit nuage de poussière sous les pieds
function poussiere([x, y], rotation) {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI - Math.PI   // vers le haut, en éventail
    const dx = Math.cos(a) * 22, dy = Math.sin(a) * 10
    const [rx, ry] = tourner([dx, dy], rotation)
    const grain = creer('circle', { class: 'grain', cx: x, cy: y, r: 3 }, $('#acteurs'))
    grain.animate(
      [{ transform: 'translate(0,0)', opacity: 0.8 }, { transform: `translate(${rx}px,${ry}px)`, opacity: 0 }],
      { duration: 600, easing: 'ease-out' },
    ).onfinish = () => grain.remove()
  }
}


function montrer(id, visible) { $(id).classList.toggle('visible', visible) }

// ---------- début / fin de partie
function attendre() {
  // nouvelle partie : on commence par choisir le niveau
  etat = 'niveau'
  remettreAZero()
  montrer('#intro', false)
  montrer('#choix-niveau', true)
  signaler('niveau')
}

function remettreAZero() {
  s = 0; d = 0; duree = reglages.duree; etoiles = 0; vies = VIES
  $('#revelation').classList.remove('visible')
  $('#fixe').replaceChildren()
  majHud()
}

function choisirNiveau(nom) {
  reglages = NIVEAUX[nom]
  remettreAZero()
  montrer('#choix-niveau', false)
  montrer('#intro', true)            // maintenant : poser deux doigts pour partir
  etat = 'attente'
  signaler('attente')
  son('depart')
}

function commencer() {
  base = angle                      // la position actuelle de la roue = "pièce droite"
  montrer('#intro', false)
  etat = 'marche'
  signaler('marche')
  son('depart')
}

// ---------- le mur d'en face est devenu le sol : on continue
function passer() {
  s++; d = 0; etat = 'marche'; duree *= reglages.acceleration; etoiles++
  $('#etoiles').innerHTML = Array.from({ length: NB_ESCALIERS - 1 }, (_, i) =>
    `<span class="${i < etoiles ? 'gagnee' : ''}">★</span>`).join('')
  signaler('bravo')
  son('atterrit')
  poussiere(surLEscalier(ESCALIERS[s], 0), -90 * s)
  envolerHabitant(etoiles - 1)
  $('#etoiles').classList.remove('pop'); void $('#etoiles').offsetWidth; $('#etoiles').classList.add('pop')
}

// ---------- trop tard : il tombe, on perd un cœur
function tomber() {
  etat = 'chute'
  vies--
  majHud()
  signaler('rate')
  son('chute')
  const clone = personnage($('#fixe'), 'voyageur')
  const t0 = performance.now()
  const anim = (t) => {
    const k = (t - t0) / 1000
    clone.placer([k * 60, 60 + 700 * k * k], k * 400)
    clone.g.style.opacity = Math.max(1 - k / 1.2, 0)
    if (k < 1.2) requestAnimationFrame(anim)
    else { clone.g.remove(); ecranRate() }
  }
  requestAnimationFrame(anim)
}

// ---------- l'écran "Raté !" avec compte à rebours, puis on recommence
function ecranRate() {
  const perdu = vies <= 0
  etat = 'rate'
  $('#rate-signe').textContent = perdu ? '✗✗✗' : '✗'
  $('#rate-coeurs').innerHTML = Array.from({ length: VIES }, (_, i) =>
    `<span class="${i < vies ? '' : 'perdu'}">♥</span>`).join('')
  signaler(perdu ? 'perdu' : 'rate')
  montrer('#rate', true)

  let n = 3
  $('#compte').textContent = n
  son('compte')
  const tic = setInterval(() => {
    n--
    $('#compte').textContent = n > 0 ? n : 'GO !'
    son(n > 0 ? 'compte' : 'go')
    if (n > 0) return
    clearInterval(tic)
    setTimeout(() => {
      montrer('#rate', false)
      if (perdu) { remettreAZero(); commencer() }   // plus de cœurs : tout depuis le début (même niveau)
      else {
        base = angle - s * 90                  // on recale : la pièce est remise droite pour cet escalier
        d = 0; etat = 'marche'
        signaler('marche')
      }
    }, 600)
  }, 900)
}

function gagner() {
  etat = 'victoire'
  signaler('victoire')
  son('victoire')
  lancerConfettis()

  // la médaille dépend des cœurs qui restent
  const medailles = { 3: ['or', '🥇'], 2: ['argent', '🥈'], 1: ['bronze', '🥉'] }
  const [nom, icone] = medailles[vies] ?? medailles[1]
  $('#medaille').className = nom
  $('#medaille').textContent = icone

  // les habitants retrouvés s'allument À LEUR PLACE dans le vrai tableau
  const lumieres = $('#lumieres')
  lumieres.replaceChildren()
  HABITANTS.forEach((id, i) => {
    const l = document.createElement('div')
    l.className = 'lumiere'
    l.style.animationDelay = `${2.8 + i * 0.5}s`
    placer(l, PERSONNAGES.find((p) => p.id === id), 4)
    lumieres.append(l)
  })

  setTimeout(() => { $('#revelation').classList.add('visible'); son('medaille') }, 2200)
  setTimeout(attendre, 18000)
}

// =============================================================
// Boucle du jeu (60 fois par seconde)
// =============================================================
let precedent = performance.now()
function boucle(t) {
  const dt = Math.min(t - precedent, 50)
  precedent = t
  const e = ESCALIERS[s]
  const dernier = s === NB_ESCALIERS - 1
  const a = angleJeu()
  const suivantOk = ecart(a, (s + 1) * 90) <= reglages.tolerance
  const solOk = ecart(a, s * 90) <= reglages.tolerance
  const critique = !dernier && d > e.longueur * 0.6 && !suivantOk   // le moment où il faut tourner

  if (etat === 'marche') {
    d += (e.longueur / duree) * dt
    if (!dernier && suivantOk && d > e.longueur * 0.6) passer()       // il a tourné à temps
    else if (d >= e.longueur) {
      d = e.longueur
      if (dernier) gagner()
      else { etat = 'bord'; tempsAuBord = 0 }
    }
    if (etat === 'marche') signaler(critique ? 'danger' : 'marche')
  } else if (etat === 'bord') {
    tempsAuBord += dt
    if (suivantOk) passer()                                           // sauvé de justesse !
    else if (tempsAuBord > reglages.attenteBord) tomber()
  }

  // --- petit signe "tourne" (une flèche, pas de texte)
  montrer('#tourne', (etat === 'marche' && critique) || etat === 'bord')

  // --- le voyageur
  const pieds = surLEscalier(ESCALIERS[s], d)
  voyageur.placer(pieds, -90 * s)
  voyageur.g.style.opacity = etat === 'chute' || etat === 'rate' ? 0 : 1
  const enMarche = etat === 'marche'
  voyageur.marcher(enMarche ? t / 90 : 0)
  const inquiet = etat === 'bord' || (enMarche && !solOk)
  voyageur.vaciller(inquiet ? Math.sin(t / 50) * 12 : 0, etat === 'bord' || critique)

  // --- la caméra suit le voyageur, le monde tourne autour de lui
  camera = [camera[0] + (pieds[0] - camera[0]) * 0.08, camera[1] + (pieds[1] - camera[1]) * 0.08]
  $('#camera').setAttribute('transform',
    `translate(0,70) scale(${ZOOM}) rotate(${a}) translate(${-camera[0]},${-camera[1]})`)

  requestAnimationFrame(boucle)
}

function lancerConfettis() {
  const morceaux = Array.from({ length: 90 }, (_, i) => ({
    el: creer('rect', { width: 8, height: 12, fill: COULEURS[i % COULEURS.length] }, $('#fixe')),
    x: (Math.random() - 0.5) * 640, y: -200 - Math.random() * 300,
    v: 80 + Math.random() * 120, r: Math.random() * 360, vr: (Math.random() - 0.5) * 500,
  }))
  let prec = performance.now()
  const anim = (t) => {
    const dt = (t - prec) / 1000; prec = t
    for (const m of morceaux) {
      m.y += m.v * dt; m.r += m.vr * dt
      m.el.setAttribute('transform', `translate(${m.x},${m.y}) rotate(${m.r})`)
    }
    if (etat === 'victoire') requestAnimationFrame(anim)
  }
  requestAnimationFrame(anim)
}

attendre()
requestAnimationFrame(boucle)