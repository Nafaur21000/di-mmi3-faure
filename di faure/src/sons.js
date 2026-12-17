// Petits sons fabriqués par le navigateur (Web Audio) : aucun fichier à charger.
// On les joue depuis la TABLE : c'est elle qu'on touche, donc le navigateur
// autorise le son. Au musée, table et VP sont sur le même PC → mêmes haut-parleurs.

let ctx = null
let grondement = null

// à appeler au premier toucher (les navigateurs bloquent le son avant)
export function activerSon() {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
}

function note(freq, duree, { type = 'sine', volume = 0.2, decalage = 0, glisse = null } = {}) {
  if (!ctx) return
  const t = ctx.currentTime + decalage
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (glisse) osc.frequency.exponentialRampToValueAtTime(glisse, t + duree)
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + duree)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + duree + 0.05)
}

// petit bruit sourd (pour les pas et les atterrissages)
function choc(volume = 0.25, grave = 120) {
  if (!ctx) return
  const duree = 0.08
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duree, ctx.sampleRate)
  const d = buffer.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const filtre = ctx.createBiquadFilter()
  filtre.type = 'lowpass'
  filtre.frequency.value = grave * 6
  const gain = ctx.createGain()
  gain.gain.value = volume
  src.connect(filtre).connect(gain).connect(ctx.destination)
  src.start()
}

export const SONS = {
  pas: () => choc(0.12, 90),
  atterrit: () => { choc(0.35, 60); note(110, 0.2, { volume: 0.2 }) },
  etoile: () => [880, 1175, 1568].forEach((f, i) => note(f, 0.3, { type: 'triangle', volume: 0.15, decalage: i * 0.07 })),
  chute: () => { note(900, 1.1, { type: 'triangle', volume: 0.18, glisse: 90 }); setTimeout(() => choc(0.4, 50), 1000) },
  compte: () => note(660, 0.15, { type: 'square', volume: 0.08 }),
  go: () => note(990, 0.35, { type: 'square', volume: 0.1 }),
  depart: () => [523, 659].forEach((f, i) => note(f, 0.2, { type: 'triangle', volume: 0.15, decalage: i * 0.1 })),
  victoire: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
    note(f, i === 5 ? 0.8 : 0.22, { type: 'triangle', volume: 0.16, decalage: i * 0.14 })),
  medaille: () => note(1568, 1.2, { type: 'sine', volume: 0.12 }),

  // ---------- version adulte : plus calme, plus "musée"
  // nouveau personnage à remettre à l'endroit : deux notes douces
  nouvelle: () => [392, 523].forEach((f, i) => note(f, 0.5, { type: 'sine', volume: 0.1, decalage: i * 0.18 })),
  // on approche de la bonne position : un tout petit "tic"
  proche: () => note(1320, 0.12, { type: 'sine', volume: 0.05 }),
  // trop vite : deux notes graves qui grincent
  alerte: () => { note(220, 0.22, { type: 'square', volume: 0.05 }); note(196, 0.3, { type: 'square', volume: 0.05, decalage: 0.15 }) },
  // il se décroche de la gravure, siffle en tombant, puis "boum" en bas
  // (calé sur l'animation : 0,35 s de secousse puis ~2 s de chute)
  decroche: () => {
    choc(0.3, 80)
    note(70, 0.35, { type: 'sawtooth', volume: 0.05 })
    note(1000, 1.9, { type: 'sine', volume: 0.1, glisse: 120, decalage: 0.35 })
    setTimeout(() => choc(0.45, 45), 2200)
  },
  // personnage trouvé : une cloche
  revele: () => cloche(523, 0.14),
  // moment final : les trois mondes ensemble, un accord de cloches
  finale: () => [392, 494, 587, 784].forEach((f, i) => cloche(f, 0.1, i * 0.25)),
}

// cloche : plusieurs sinus qui s'éteignent lentement (sonne comme du métal)
function cloche(freq, volume = 0.12, decalage = 0) {
  note(freq, 2.5, { volume, decalage })
  note(freq * 2.76, 1.2, { volume: volume * 0.4, decalage })
  note(freq * 5.4, 0.6, { volume: volume * 0.2, decalage })
}

// Grondement de pierre pendant que la pièce tourne (volume = vitesse de la roue)
export function gronder(vitesse) {
  if (!ctx) return
  if (!grondement) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = buffer.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true
    const filtre = ctx.createBiquadFilter()
    filtre.type = 'lowpass'
    filtre.frequency.value = 180
    grondement = ctx.createGain()
    grondement.gain.value = 0
    src.connect(filtre).connect(grondement).connect(ctx.destination)
    src.start()
  }
  grondement.gain.setTargetAtTime(Math.min(vitesse / 400, 0.5), ctx.currentTime, 0.06)
}