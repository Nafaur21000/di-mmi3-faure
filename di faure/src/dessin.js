// Outils pour dessiner le bâtiment d'Escher en SVG (encre, hachures, volume).
const NS = 'http://www.w3.org/2000/svg'

let calque = null                       // où l'on dessine
export function dessinerDans(el) { calque = el }

function creer(tag, attributs, parent = calque) {
  const el = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attributs)) el.setAttribute(k, v)
  parent.append(el)
  return el
}
const pts = (liste) => liste.map((p) => p.join(',')).join(' ')
const plus = ([a, b], [c, d]) => [a + c, b + d]

// "Le haut" de chaque gravité
export const HAUT = { haut: [0, -1], bas: [0, 1], gauche: [-1, 0], droite: [1, 0] }

// Profondeur : on voit tout un peu de 3/4 (le "fond" est vers le haut-gauche)
const PROF = [-9, -7]

// =============================================================
// Personnage sans visage, debout en (x, y), la tête vers "haut"
// =============================================================
export function personnage([x, y], haut) {
  const angle = Math.atan2(haut[0], -haut[1]) * 180 / Math.PI
  const g = creer('g', { class: 'personnage', transform: `translate(${x},${y}) rotate(${angle}) scale(1.15)` })
  creer('line', { class: 'membre', x1: -2, y1: -9, x2: -4, y2: 0 }, g)
  creer('line', { class: 'membre', x1: 2, y1: -9, x2: 4, y2: 0 }, g)
  creer('path', { class: 'tunique', d: 'M-4,-22 Q0,-24 4,-22 L6.5,-9 L-6.5,-9 Z' }, g)
  creer('line', { class: 'membre', x1: -4, y1: -20, x2: -7, y2: -12 }, g)
  creer('line', { class: 'membre', x1: 4, y1: -20, x2: 7, y2: -12 }, g)
  creer('ellipse', { class: 'tete', cx: 0, cy: -27.5, rx: 4.2, ry: 5 }, g)
  return g
}

// Repère d'une gravité : P(a, b) = "a en avant, b vers le haut" depuis le départ
function repere(depart, haut, sens) {
  const [ux, uy] = haut
  const [rx, ry] = [-uy * sens, ux * sens]
  return (a, b) => [depart[0] + rx * a + ux * b, depart[1] + ry * a + uy * b]
}

// =============================================================
// Escalier en volume : n marches à partir de "depart"
// =============================================================
export function escalier({ depart, n, haut, sens = 1, personnages = [] }) {
  const P = repere(depart, haut, sens)
  const W = 20, H = 15, E = 12
  const g = creer('g', { class: 'escalier' })

  // 1. dessus des marches (clair) et contremarches (hachurées), vers le fond
  for (let k = 0; k < n; k++) {
    const a = P(k * W, k * H), b = P(k * W, (k + 1) * H), c = P((k + 1) * W, (k + 1) * H)
    creer('polygon', { class: 'contremarche', points: pts([a, b, plus(b, PROF), plus(a, PROF)]) }, g)
    creer('polygon', { class: 'dessus', points: pts([b, c, plus(c, PROF), plus(b, PROF)]) }, g)
  }

  // 2. rampe du fond : balustres + main courante
  const tetes = []
  for (let k = 0; k < n; k++) {
    const pied = plus(P(k * W + W / 2, (k + 1) * H), PROF)
    const tete = plus(P(k * W + W / 2, (k + 1) * H + 22), PROF)
    creer('line', { class: 'balustre', x1: pied[0], y1: pied[1], x2: tete[0], y2: tete[1] }, g)
    tetes.push(tete)
  }
  creer('polyline', { class: 'rampe', points: pts(tetes) }, g)

  // 3. personnages (entre la rampe et le flanc)
  for (const k of personnages) personnage(plus(P(k * W + W / 2, (k + 1) * H), [PROF[0] / 2, PROF[1] / 2]), haut)

  // 4. flanc de l'escalier (le côté vers nous), sombre
  const flanc = [P(0, -E), P(0, 0)]
  for (let k = 0; k < n; k++) flanc.push(P(k * W, (k + 1) * H), P((k + 1) * W, (k + 1) * H))
  flanc.push(P(n * W, n * H - E))
  creer('polygon', { class: 'flanc', points: pts(flanc) }, g)

  return P(n * W, n * H)
}

// =============================================================
// Palier (dalle en volume), avec une arche au fond si on veut
// =============================================================
export function palier({ depart, longueur, haut, sens = 1, arche = false, personnages = [] }) {
  const P = repere(depart, haut, sens)
  const E = 12
  const g = creer('g', { class: 'palier' })

  if (arche) {
    const m = longueur / 2
    const f = (a, b) => plus(P(a, b), PROF)
    creer('path', { class: 'mur', d: `M${f(m - 30, 0)} L${f(m - 30, 66)} L${f(m + 30, 66)} L${f(m + 30, 0)} Z` }, g)
    creer('path', {
      class: 'porte',
      d: `M${f(m - 18, 0)} L${f(m - 18, 34)} Q${f(m - 18, 52)} ${f(m, 52)} Q${f(m + 18, 52)} ${f(m + 18, 34)} L${f(m + 18, 0)} Z`,
    }, g)
  }

  const a = P(0, 0), b = P(longueur, 0)
  creer('polygon', { class: 'dessus', points: pts([a, b, plus(b, PROF), plus(a, PROF)]) }, g)
  for (const d of personnages) personnage(plus(P(d, 0), [PROF[0] / 2, PROF[1] / 2]), haut)
  creer('polygon', { class: 'flanc', points: pts([a, b, P(longueur, -E), P(0, -E)]) }, g)

  return b
}

// =============================================================
// Fenêtre en arc avec un arbre du jardin (comme dans le tableau)
// =============================================================
export function fenetre({ position, haut }) {
  const P = repere(position, haut, 1)
  const g = creer('g', { class: 'fenetre' })
  creer('path', { class: 'mur', d: `M${P(-26, 0)} L${P(-26, 70)} L${P(26, 70)} L${P(26, 0)} Z` }, g)
  creer('path', { class: 'ciel', d: `M${P(-16, 6)} L${P(-16, 40)} Q${P(-16, 58)} ${P(0, 58)} Q${P(16, 58)} ${P(16, 40)} L${P(16, 6)} Z` }, g)
  const t = P(0, 6), h = P(0, 26), c = P(0, 36)
  creer('line', { class: 'tronc', x1: t[0], y1: t[1], x2: h[0], y2: h[1] }, g)
  creer('circle', { class: 'arbre', cx: c[0], cy: c[1], r: 11 }, g)
}