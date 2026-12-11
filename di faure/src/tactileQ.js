import { envoyer } from './canal.js'
import { allerVers } from './navigation.js'
import { QUESTIONS, POINTS } from './questions.js'

// C'est la table qui mène le quiz : elle décide et elle prévient le VP.

const $ = (s) => document.querySelector(s)
const body = document.body
const RETOUR_ACCUEIL_MS = 8000     // après le score
const INACTIVITE_MS = 40000        // personne ne touche → accueil

let niveau = null
let questions = []
let n = 0                          // numéro de la question
let saisie = ''                    // ce qui est tapé au pavé
let avecIndice = false
let score = 0

// ---------- prévenir le VP de ce qu'il doit afficher
function majVP(extra = {}) {
  envoyer({
    type: 'quiz',
    vue: body.dataset.vue,
    niveau,
    numero: n + 1,
    total: questions.length,
    question: questions[n]?.texte,
    saisie,
    propositions: avecIndice ? questions[n].propositions : null,
    score,
    max: questions.length * POINTS.sansIndice,
    ...extra,
  })
}

// ---------- 1. niveau
document.querySelectorAll('[data-niveau]').forEach((b) => {
  b.addEventListener('pointerup', () => {
    niveau = b.dataset.niveau
    questions = QUESTIONS[niveau]
    n = 0
    score = 0
    poserQuestion()
  })
})

// ---------- 2. questions
function poserQuestion() {
  saisie = ''
  avecIndice = false
  body.classList.remove('avec-indice', 'juste', 'faux')
  body.dataset.vue = 'question'
  $('#saisie').textContent = ''
  // les 4 propositions (cachées tant qu'on n'a pas demandé l'indice)
  $('#propositions').innerHTML = questions[n].propositions
    .map((p) => `<button data-proposition="${p}">${p}</button>`).join('')
  document.querySelectorAll('[data-proposition]').forEach((b) =>
    b.addEventListener('pointerup', () => repondre(Number(b.dataset.proposition), b)))
  majVP()
}

// le pavé numérique
document.querySelectorAll('[data-chiffre]').forEach((b) => {
  b.addEventListener('pointerup', () => {
    if (saisie.length >= 4) return
    saisie += b.dataset.chiffre
    $('#saisie').textContent = saisie
    majVP()
  })
})
$('#effacer').addEventListener('pointerup', () => {
  saisie = saisie.slice(0, -1)
  $('#saisie').textContent = saisie
  majVP()
})
$('#valider').addEventListener('pointerup', () => {
  if (saisie !== '') repondre(Number(saisie))
})

// l'indice : on remplace le pavé par 4 propositions
$('#btn-indice').addEventListener('pointerup', () => {
  avecIndice = true
  body.classList.add('avec-indice')
  majVP()
})

function repondre(valeur, bouton) {
  const q = questions[n]
  const juste = valeur === q.reponse
  if (juste) score += avecIndice ? POINTS.avecIndice : POINTS.sansIndice

  body.dataset.vue = 'reponse'
  body.classList.add(juste ? 'juste' : 'faux')
  if (bouton) bouton.classList.add(juste ? 'juste' : 'faux')
  majVP({ juste, reponse: q.reponse, choisi: valeur })

  setTimeout(() => {
    n++
    if (n < questions.length) poserQuestion()
    else afficherScore()
  }, 2200)
}

// ---------- 3. score, puis retour à l'accueil
function afficherScore() {
  body.dataset.vue = 'score'
  body.classList.remove('avec-indice', 'juste', 'faux')
  $('#note').textContent = `${score} / ${questions.length * POINTS.sansIndice}`
  majVP()
  setTimeout(() => allerVers('accueil'), RETOUR_ACCUEIL_MS)
}

// ---------- navigation et inactivité
$('#retour').addEventListener('pointerup', () => allerVers('accueil'))

let minuteur
function reveil() {
  clearTimeout(minuteur)
  minuteur = setTimeout(() => allerVers('accueil'), INACTIVITE_MS)
}
document.addEventListener('pointerdown', reveil)
reveil()

// le VP vient de s'ouvrir : on lui dit où on en est
setTimeout(majVP, 400)