import { ecouter } from './canal.js'
import { suivreLaTable } from './navigation.js'

// Le VP affiche en grand ce qui se passe sur la table.
suivreLaTable()

const $ = (s) => document.querySelector(s)
const NIVEAUX = { facile: 'Facile', moyen: 'Moyen', difficile: 'Difficile' }

ecouter((msg) => {
  if (msg.type !== 'quiz') return
  const vue = msg.vue === 'reponse' ? 'question' : msg.vue
  document.body.dataset.vue = vue
  document.body.className = msg.vue === 'reponse' ? (msg.juste ? 'juste' : 'faux') : ''

  if (vue === 'question') {
    $('#numero').textContent = `${NIVEAUX[msg.niveau]} · Question ${msg.numero} / ${msg.total}`
    $('#question').textContent = msg.question

    // ce que le visiteur tape au pavé, en direct
    $('#saisie').textContent = msg.saisie || '…'
    $('#saisie').style.display = msg.propositions ? 'none' : ''

    // les 4 propositions (si indice)
    $('#propositions').innerHTML = (msg.propositions ?? []).map((p) => {
      let classe = ''
      if (msg.vue === 'reponse' && p === msg.reponse) classe = 'juste'
      else if (msg.vue === 'reponse' && p === msg.choisi) classe = 'faux'
      return `<span class="${classe}">${p}</span>`
    }).join('')

    // verdict
    $('#verdict').textContent = msg.vue !== 'reponse' ? (msg.propositions ? 'Indice : choisissez parmi ces 4 réponses' : '')
      : msg.juste ? 'Bonne réponse !' : `La bonne réponse était ${msg.reponse}`
    if (msg.vue === 'reponse' && !msg.propositions) $('#saisie').textContent = msg.choisi
  }

  if (vue === 'score') {
    $('#score').textContent = `${msg.score} / ${msg.max}`
    const ratio = msg.score / msg.max
    const nb = ratio === 1 ? 3 : ratio >= 0.5 ? 2 : ratio > 0 ? 1 : 0
    $('#etoiles').innerHTML = [0, 1, 2].map((i) => `<span class="${i < nb ? 'gagnee' : ''}">★</span>`).join('')
    $('#message').textContent = ['Escher vous attend pour une revanche !', 'Pas mal ! Encore un tour ?', 'Très bien !', 'Parfait, un vrai connaisseur d’Escher !'][nb]
  }
})